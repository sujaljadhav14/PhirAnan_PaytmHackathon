// Growth agent smoke tests (docs/AGENT.md §10) on in-memory Postgres with a fake LLM.
// fetch is stubbed to fail, so there is no network: weather is "unavailable" and any
// real provider call fails (which is exactly the fallback case).
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { eq } from 'drizzle-orm'
import { schema, shops, customers, nudges, agentRuns } from '../src/server/db/schema'
import { setDbForTests, type Db } from '../src/server/db/client'
import { join } from '../src/server/services/customer'
import { onboard } from '../src/server/services/merchant'
import { resetData, seedSample } from '../src/server/seed'
import { runAgent } from '../src/server/agent/runner'
import { openNudge, dismissNudge } from '../src/server/services/nudges'
import type { LlmClient, LlmTurn } from '../src/server/agent/llm'
import { summarise } from '../src/server/services/weather'

let pg: PGlite
let db: Db
const DAY = 86_400_000
const NOW = new Date('2026-11-29T06:30:00Z') // 12:00 IST
const BASE = 'http://localhost:3000'

beforeAll(async () => {
  pg = new PGlite()
  const d = drizzle(pg, { schema })
  await migrate(d, { migrationsFolder: 'drizzle' })
  db = d as unknown as Db
  setDbForTests(db)
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('network disabled in tests') }))
})
afterAll(async () => {
  vi.unstubAllGlobals()
  setDbForTests(undefined)
  await pg.close()
})
beforeEach(async () => {
  await resetData(db, 'all')
})

/** A tea shop with five customers: A, B, E consent; C never consented; D messaged 2 days ago. */
async function scenario() {
  const { shop } = await onboard(
    db,
    { name: 'Test Chai', category: 'tea', lat: 19.1136, lon: 72.8697, reward_text: 'Free chai on the 5th visit', reward_after: 5, lane_opt_in: true },
    BASE
  )
  const visitsFor = async (phone: string, name: string, lang: 'en' | 'hi' | 'mr', daysAgo: number[], consent: boolean) => {
    let token: string | undefined
    for (const d of daysAgo) {
      const r = await join(db, { shop_code: shop.code, phone: token ? undefined : phone, customer_token: token, name, language: lang, consent }, new Date(NOW.getTime() - d * DAY))
      token = r.customer_token!
    }
    const [c] = await db.select().from(customers).where(eq(customers.phone, `91${phone}`))
    return c.id
  }
  const A = await visitsFor('9000000101', 'Priya', 'hi', [30, 25, 18, 11], true) // winback
  const B = await visitsFor('9000000102', 'Rahul', 'en', [9, 3], true)
  const C = await visitsFor('9000000103', 'Chetan', 'en', [12, 6, 2], false) // no consent
  const D = await visitsFor('9000000104', 'Deepa', 'mr', [20, 15, 14], true) // messaged recently
  const E = await visitsFor('9000000105', 'Esha', 'en', [5], true)
  const [row] = await db.select().from(shops).where(eq(shops.code, shop.code))
  const [run] = await db.insert(agentRuns).values({ shopId: row.id, mode: 'rules', provider: 'none', model: 'rules' }).returning()
  await db.insert(nudges).values({
    agentRunId: run.id, shopId: row.id, customerId: D, kind: 'winback', sendWindow: 'today', reason: 'r', messageText: 'm',
    messageLang: 'mr', englishGloss: 'g', status: 'opened', createdAt: new Date(NOW.getTime() - 2 * DAY), decidedAt: new Date(NOW.getTime() - 2 * DAY),
  })
  return { shop: row, ids: { A, B, C, D, E } }
}

function fakeLlm(turns: (LlmTurn | Error)[]): LlmClient {
  let i = 0
  return {
    provider: 'fake',
    model: 'fake-1',
    async chat() {
      const t = turns[Math.min(i++, turns.length - 1)]
      if (t instanceof Error) throw t
      return t
    },
  }
}

describe('rules mode', () => {
  it('proposes at most 3, never a non-consenting or recently messaged customer, with links added by code', async () => {
    const { shop, ids } = await scenario()
    const r = await runAgent(db, shop, { mode: 'rules', baseUrl: BASE, now: NOW, llm: null })
    expect(r.run.mode).toBe('rules')
    expect(r.run.fallback_used).toBe(false)
    expect(r.proposals.length).toBeLessThanOrEqual(3)
    expect(r.proposals.length).toBe(3) // A, B, E are eligible
    const saved = await db.select().from(nudges).where(eq(nudges.agentRunId, r.run.id))
    const who = saved.map((n) => n.customerId)
    expect(who).not.toContain(ids.C)
    expect(who).not.toContain(ids.D)
    const priya = r.proposals.find((p) => p.customer_label === 'Priya')!
    expect(priya.kind).toBe('winback')
    expect(priya.message_lang).toBe('hi')
    expect(priya.message_text).toContain('11 din ho gaye')
    expect(priya.reason).toBe('Came 4 times, last visit 11 days ago.')
    expect(priya.message_text).toContain(`${BASE}/j/${shop.code}`)
    expect(priya.message_text).toMatch(/Stop messages: http:\/\/localhost:3000\/x\/\S+/)
    // the trace says weather was unavailable, so no rain anywhere
    expect(r.run.trace.some((s) => s.summary.startsWith('No weather data'))).toBe(true)
    expect(r.proposals.every((p) => !/rain|baarish|paus/i.test(p.message_text))).toBe(true)
  })

  it('enforces the daily cap across runs; a re-run replaces unsent proposals', async () => {
    const { shop } = await scenario()
    const first = await runAgent(db, shop, { mode: 'rules', baseUrl: BASE, now: NOW, llm: null })
    await openNudge(db, shop, first.proposals[0].id)
    const second = await runAgent(db, shop, { mode: 'rules', baseUrl: BASE, now: new Date(NOW.getTime() + 60_000), llm: null })
    expect(second.proposals.length).toBe(2) // 3 a day, 1 already opened
    const old = await db.select().from(nudges).where(eq(nudges.agentRunId, first.run.id))
    expect(old.filter((n) => n.status === 'superseded').length).toBe(2)
    for (const p of second.proposals) await openNudge(db, shop, p.id)
    const third = await runAgent(db, shop, { mode: 'rules', baseUrl: BASE, now: new Date(NOW.getTime() + 120_000), llm: null })
    expect(third.proposals.length).toBe(0)
    expect(third.run.trace.some((s) => s.name === 'daily_cap')).toBe(true)
  })
})

describe('LLM modes with guardrails', () => {
  it('single: drops a customer the tools did not return and replaces a message with an invented number', async () => {
    const { shop, ids } = await scenario()
    const reply = {
      proposals: [
        { customer_id: ids.C, kind: 'winback', message_text: 'Hi Chetan!', message_lang: 'en', english_gloss: 'Hi Chetan!' },
        { customer_id: ids.A, kind: 'winback', message_text: 'Priya ji, 50% off aaj!', message_lang: 'hi', english_gloss: 'Priya, 50% off today!', used_facts: [{ fact: 'visits', value: 4 }] },
        { customer_id: ids.B, kind: 'slow_hour', message_text: 'Hi Rahul, come for chai today!', message_lang: 'en', english_gloss: 'Hi Rahul, come for chai today!' },
      ],
    }
    const r = await runAgent(db, shop, { mode: 'single', baseUrl: BASE, now: NOW, llm: fakeLlm([{ text: JSON.stringify(reply), calls: [] }]) })
    expect(r.run.mode).toBe('single')
    expect(r.run.provider).toBe('fake')
    expect(r.proposals.length).toBe(2)
    const priya = r.proposals.find((p) => p.customer_label === 'Priya')!
    expect(priya.message_text).toContain('11 din ho gaye') // template, not "50% off"
    expect(priya.message_text).not.toContain('50%')
    const g = r.run.trace.find((s) => s.name === 'guardrails')!.summary
    expect(g).toContain('1 dropped: not an allowed customer')
    expect(g).toContain('1 replaced by template')
    const rahul = r.proposals.find((p) => p.customer_label === 'Rahul')!
    expect(rahul.message_text.startsWith('Hi Rahul, come for chai today!')).toBe(true)
  })

  it('a reward promise is allowed only for a customer one stamp away', async () => {
    const { shop, ids } = await scenario() // reward after 5; Priya has 4 stamps, Rahul 2
    const reply = {
      proposals: [
        { customer_id: ids.A, kind: 'winback', message_text: 'Priya ji, ek aur visit aur free chai!', message_lang: 'hi', english_gloss: 'Priya, one more visit and free chai!' },
        { customer_id: ids.B, kind: 'winback', message_text: 'Rahul, one more visit and your chai is free!', message_lang: 'en', english_gloss: 'Rahul, one more visit and your chai is free!' },
      ],
    }
    const r = await runAgent(db, shop, { mode: 'single', baseUrl: BASE, now: NOW, llm: fakeLlm([{ text: JSON.stringify(reply), calls: [] }]) })
    const priya = r.proposals.find((p) => p.customer_label === 'Priya')!
    const rahul = r.proposals.find((p) => p.customer_label === 'Rahul')!
    expect(priya.message_text.startsWith('Priya ji, ek aur visit aur free chai!')).toBe(true)
    expect(rahul.message_text).not.toContain('free')
    expect(r.run.trace.find((s) => s.name === 'guardrails')!.summary).toContain('3 stamps are still needed')
  })

  it('an English customer never gets a Hindi message labelled English', async () => {
    const { shop, ids } = await scenario() // Rahul's language is en
    const reply = { proposals: [{ customer_id: ids.B, kind: 'slow_hour', message_text: 'Rahul, aaj hamare stall par chai lijiye!', message_lang: 'en', english_gloss: 'Rahul, have tea at our stall today!' }] }
    const r = await runAgent(db, shop, { mode: 'single', baseUrl: BASE, now: NOW, llm: fakeLlm([{ text: JSON.stringify(reply), calls: [] }]) })
    expect(r.proposals[0].message_text.startsWith('Hi Rahul!')).toBe(true)
    expect(r.run.trace.find((s) => s.name === 'guardrails')!.summary).toContain('not written in English')
  })

  it('loop: calls tools, then submit_plan', async () => {
    const { shop, ids } = await scenario()
    const llm = fakeLlm([
      { text: null, calls: [{ id: 't1', name: 'list_candidates', args: {} }] },
      { text: null, calls: [{ id: 't2', name: 'get_customer_history', args: { customer_id: ids.A } }] },
      {
        text: null,
        calls: [{ id: 't3', name: 'submit_plan', args: { proposals: [{ customer_id: ids.A, kind: 'winback', message_text: 'Priya ji, 11 din ho gaye! Aaiye.', message_lang: 'hi', english_gloss: 'Priya, it has been 11 days! Come by.', used_facts: [{ fact: 'last_visit_days', value: 11 }] }] } }],
      },
    ])
    const r = await runAgent(db, shop, { mode: 'loop', baseUrl: BASE, now: NOW, llm })
    expect(r.run.mode).toBe('loop')
    expect(r.proposals.length).toBe(1)
    expect(r.proposals[0].message_text.startsWith('Priya ji, 11 din ho gaye! Aaiye.')).toBe(true)
    expect(r.run.trace.map((s) => s.name)).toEqual(expect.arrayContaining(['list_candidates', 'get_customer_history', 'submit_plan', 'guardrails']))
  })

  it('falls back loop → single → rules when the provider fails, and says so', async () => {
    const { shop } = await scenario()
    const r = await runAgent(db, shop, { mode: 'loop', baseUrl: BASE, now: NOW, llm: fakeLlm([new Error('HTTP 500')]) })
    expect(r.run.mode).toBe('rules')
    expect(r.run.fallback_used).toBe(true)
    expect(r.run.trace.filter((s) => s.type === 'fallback').length).toBe(2)
    expect(r.proposals.length).toBe(3)
  })

  it('without a configured provider, an AI mode falls back to rules', async () => {
    const { shop } = await scenario()
    const saved = { ...process.env }
    process.env.LLM_PROVIDER = 'none'
    const r = await runAgent(db, shop, { mode: 'single', baseUrl: BASE, now: NOW })
    process.env = saved
    expect(r.run.mode).toBe('rules')
    expect(r.run.fallback_used).toBe(true)
    expect(r.run.trace.some((s) => s.summary.startsWith('No AI provider is set up'))).toBe(true)
  })
})

describe('send and skip', () => {
  it('open marks "opened" and returns a wa.me link; sample shops get no number', async () => {
    const { shop } = await scenario()
    const r = await runAgent(db, shop, { mode: 'rules', baseUrl: BASE, now: NOW, llm: null })
    const o = await openNudge(db, shop, r.proposals[0].id)
    expect(o.whatsapp_url).toMatch(/^https:\/\/wa\.me\/91900000010\d\?text=/)
    const d = await dismissNudge(db, shop, r.proposals[1].id)
    expect(d.status).toBe('dismissed')
    await expect(openNudge(db, shop, r.proposals[1].id)).rejects.toMatchObject({ code: 'nudge_closed' })

    const seeded = await seedSample(db, NOW)
    const [sampleShop] = await db.select().from(shops).where(eq(shops.code, seeded.shops[0].code))
    const s = await runAgent(db, sampleShop, { mode: 'rules', baseUrl: BASE, now: NOW, llm: null })
    if (s.proposals.length) {
      const so = await openNudge(db, sampleShop, s.proposals[0].id)
      expect(so.whatsapp_url.startsWith('https://wa.me/?text=')).toBe(true)
    }
  })
})

describe('weather summary', () => {
  it('finds the wettest run of hours at or above the threshold', () => {
    const times = Array.from({ length: 24 }, (_, h) => `2026-11-29T${String(h).padStart(2, '0')}:00`)
    const probs = times.map((_, h) => (h >= 17 && h < 20 ? 80 : 10))
    expect(summarise({ hourly: { time: times, precipitation_probability: probs } }, new Date('2026-11-29T06:30:00Z'))).toEqual({
      rain_window: '5–8 PM',
      max_precip_probability: 80,
    })
    const dry = times.map(() => 5)
    expect(summarise({ hourly: { time: times, precipitation_probability: dry } }, new Date('2026-11-29T06:30:00Z')).rain_window).toBeNull()
  })
})
