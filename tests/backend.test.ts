// Backend smoke tests (CLAUDE.md: one stamp per day; consent per shop; parser; honest
// data_mode). They run the real services and route handlers on an in-memory Postgres
// (PGlite) with the same migration Supabase gets, so no hosted database is needed.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { schema } from '../src/server/db/schema'
import { setDbForTests, type Db } from '../src/server/db/client'
import { ApiError } from '../src/server/http'
import { join, passport, passportShopCard } from '../src/server/services/customer'
import { onboard, dashboard, feed, customerList, scoreboard } from '../src/server/services/merchant'
import { hasActiveConsent, stopByToken, undoStopByToken } from '../src/server/services/consent'
import { globalDataMode, shopDataMode } from '../src/server/services/data-mode'
import { normaliseIndianMobile } from '../src/server/services/phone'
import { loginShop, lookupShop } from '../src/server/services/merchant-login'
import { requireMerchant } from '../src/server/auth'
import { resetData, seedSample } from '../src/server/seed'
import { consents, shops, visits } from '../src/server/db/schema'
import { eq } from 'drizzle-orm'

let pg: PGlite
let db: Db

beforeAll(async () => {
  pg = new PGlite()
  const d = drizzle(pg, { schema })
  await migrate(d, { migrationsFolder: 'drizzle' })
  db = d as unknown as Db
  setDbForTests(db)
})

afterAll(async () => {
  setDbForTests(undefined)
  await pg.close()
})

beforeEach(async () => {
  await resetData(db, 'all')
})

const MAROL = { lat: 19.1136, lon: 72.8697 }

async function makeShop(name = 'Test Chai', offset = 0) {
  return onboard(
    db,
    {
      upi_uri: 'upi://pay?pa=shop@upi&pn=Test%20Chai&mc=5812&tr=abc123&cu=INR',
      name,
      category: 'tea',
      lat: MAROL.lat + offset,
      lon: MAROL.lon,
      reward_text: 'Free chai on the 5th visit',
      reward_after: 5,
      whatsapp_phone: '98XXXXXX10'.replace(/X/g, '0'),
      lane_opt_in: true,
    },
    'http://localhost:3000'
  )
}

const DAY = 86_400_000
const PHONE = '9000000077' // obviously fake test number

describe('onboarding', () => {
  it('creates a shop from a UPI QR, masks the UPI ID and returns a join URL', async () => {
    const r = await makeShop()
    expect(r.shop.code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/)
    expect(r.shop.upi_id_masked).toBe('sh••@upi')
    expect(JSON.stringify(r.shop)).not.toContain('shop@upi')
    expect(r.join_url).toBe(`http://localhost:3000/j/${r.shop.code}`)
    expect(r.merchant_token.length).toBeGreaterThan(20)
  })

  it('rejects a QR that is not upi://pay', async () => {
    await expect(
      onboard(
        db,
        { upi_uri: 'https://example.com', name: 'X', category: 'tea', lat: 1, lon: 1, reward_text: 'r', reward_after: 5, lane_opt_in: true },
        'http://x'
      )
    ).rejects.toMatchObject({ code: 'invalid_upi_qr' })
  })

  it('puts a second shop within the join radius on the same lane', async () => {
    const a = await makeShop('A')
    const b = await makeShop('B', 0.001) // about 110 m north
    expect(b.shop.lane.id).toBe(a.shop.lane.id)
  })
})

describe('merchant sign-in with the WhatsApp number', () => {
  const phone = '98XXXXXX10'.replace(/X/g, '0')
  const asMerchant = (token: string) => new Request('http://x', { headers: { 'x-merchant-token': token } })

  it('finds the shop for a scanned QR and signs in without signing other devices out', async () => {
    const first = await makeShop()
    expect(await lookupShop(db, { upi_id: 'SHOP@upi' })).toEqual({ registered: true, can_sign_in: true })
    expect(await lookupShop(db, { upi_id: 'other@upi' })).toEqual({ registered: false, can_sign_in: false })

    const r = await loginShop(db, { phone, upi_id: 'shop@upi' })
    expect(r.status).toBe('ok')
    if (r.status !== 'ok') return
    expect(r.merchant_token).not.toBe(first.merchant_token)
    expect((await requireMerchant(db, asMerchant(r.merchant_token))).code).toBe(first.shop.code)
    expect((await requireMerchant(db, asMerchant(first.merchant_token))).code).toBe(first.shop.code)
  })

  it('rejects a wrong number and asks which shop when one number has several', async () => {
    await makeShop('Chai One')
    await expect(loginShop(db, { phone: '9111111111' })).rejects.toMatchObject({ code: 'shop_not_found' })
    await makeShop('Chai Two', 0.05)
    const r = await loginShop(db, { phone })
    expect(r.status).toBe('choose')
    if (r.status !== 'choose') return
    expect(r.shops.map((s) => s.name).sort()).toEqual(['Chai One', 'Chai Two'])
    const picked = await loginShop(db, { phone, shop_code: r.shops[0].code })
    expect(picked.status).toBe('ok')
  })
})

describe('join and stamp', () => {
  it('gives one stamp per customer, shop and day', async () => {
    const { shop } = await makeShop()
    const now = new Date('2026-11-29T05:00:00Z')
    const first = await join(db, { shop_code: shop.code, phone: PHONE, language: 'en', consent: false }, now)
    expect(first.stamp.already_today).toBe(false)
    expect(first.stamp.source).toBe('scan')
    expect(first.stamp_count_at_shop).toBe(1)

    const again = await join(db, { shop_code: shop.code, customer_token: first.customer_token!, language: 'en', consent: false }, new Date(now.getTime() + 3600_000))
    expect(again.stamp.already_today).toBe(true)
    expect(again.stamp.id).toBe(first.stamp.id)
    expect(again.stamp_count_at_shop).toBe(1)

    const tomorrow = await join(db, { shop_code: shop.code, customer_token: first.customer_token!, language: 'en', consent: false }, new Date(now.getTime() + DAY))
    expect(tomorrow.stamp.already_today).toBe(false)
    expect(tomorrow.stamp_count_at_shop).toBe(2)
  })

  it('uses the Asia/Kolkata date: 23:00 and 01:00 IST are different days', async () => {
    const { shop } = await makeShop()
    const lateNight = new Date('2026-11-29T17:30:00Z') // 23:00 IST on 29 Nov
    const a = await join(db, { shop_code: shop.code, phone: PHONE, language: 'en', consent: false }, lateNight)
    const b = await join(db, { shop_code: shop.code, customer_token: a.customer_token!, language: 'en', consent: false }, new Date(lateNight.getTime() + 2 * 3600_000))
    expect(b.stamp.already_today).toBe(false)
  })

  it('rejects an invalid phone and an unknown shop', async () => {
    const { shop } = await makeShop()
    await expect(join(db, { shop_code: shop.code, phone: '12345', language: 'en', consent: false })).rejects.toMatchObject({ code: 'invalid_phone' })
    await expect(join(db, { shop_code: 'NOPE99', phone: PHONE, language: 'en', consent: false })).rejects.toMatchObject({ code: 'shop_not_found' })
    await expect(join(db, { shop_code: shop.code, language: 'en', consent: false })).rejects.toBeInstanceOf(ApiError)
  })

  it('normalises Indian mobile numbers', () => {
    expect(normaliseIndianMobile('+91 90000 00077')).toBe('919000000077')
    expect(normaliseIndianMobile('09000000077')).toBe('919000000077')
    expect(normaliseIndianMobile('5000000077')).toBeNull()
  })

  it('records a reward when the visit count reaches reward_after', async () => {
    const { shop } = await makeShop()
    const t0 = new Date('2026-11-01T06:00:00Z')
    let token: string | undefined
    let last
    for (let i = 0; i < 5; i++) {
      last = await join(db, { shop_code: shop.code, phone: token ? undefined : PHONE, customer_token: token, language: 'en', consent: false }, new Date(t0.getTime() + i * DAY))
      token = last.customer_token!
    }
    expect(last!.reward).toEqual({ progress: 5, target: 5, text: 'Free chai on the 5th visit' })
    const [row] = await db.select().from(shops).where(eq(shops.code, shop.code))
    const list = await customerList(db, row)
    expect(list[0].reward_due).toBe(true)
  })
})

describe('consent per shop', () => {
  it('is per shop, unticked by default, and revocable by stop link with undo', async () => {
    const a = await makeShop('A')
    const b = await makeShop('B', 0.001)
    const ja = await join(db, { shop_code: a.shop.code, phone: PHONE, language: 'hi', consent: true })
    const jb = await join(db, { shop_code: b.shop.code, customer_token: ja.customer_token!, language: 'hi', consent: false })
    expect(ja.consent.whatsapp_offers).toBe(true)
    expect(jb.consent.whatsapp_offers).toBe(false)

    const [shopA] = await db.select().from(shops).where(eq(shops.code, a.shop.code))
    const [shopB] = await db.select().from(shops).where(eq(shops.code, b.shop.code))
    const custId = (await db.select().from(visits).where(eq(visits.shopId, shopA.id)))[0].customerId
    expect(await hasActiveConsent(db, custId, shopA.id)).toBe(true)
    expect(await hasActiveConsent(db, custId, shopB.id)).toBe(false)

    const [c] = await db.select().from(consents).where(eq(consents.shopId, shopA.id))
    expect(await stopByToken(db, c.stopToken)).toEqual({ shopName: 'A' })
    expect(await hasActiveConsent(db, custId, shopA.id)).toBe(false)
    await undoStopByToken(db, c.stopToken)
    expect(await hasActiveConsent(db, custId, shopA.id)).toBe(true)
    expect(await stopByToken(db, 'not-a-token')).toBeNull()
  })
})

describe('no cross-shop leaks', () => {
  it('a shop sees only its own visits; the passport hides names of uncollected shops', async () => {
    const a = await makeShop('A')
    const b = await makeShop('B', 0.001)
    const ja = await join(db, { shop_code: a.shop.code, phone: PHONE, language: 'en', consent: false })
    await join(db, { shop_code: b.shop.code, phone: '9000000088', language: 'en', consent: false })

    const [shopA] = await db.select().from(shops).where(eq(shops.code, a.shop.code))
    const listA = await customerList(db, shopA)
    expect(listA).toHaveLength(1)
    expect(listA[0].customer_label).toBe('+91 90•••• ••077')
    const f = await feed(db, shopA, null)
    expect(JSON.stringify(f)).not.toContain('9000000077')

    const p = await passport(db, (await db.select().from(visits).where(eq(visits.shopId, shopA.id)))[0].customerId)
    expect(p.total).toBe(2)
    expect(p.collected).toBe(1)
    const unc = p.shops.find((s) => !s.collected)!
    expect(Object.keys(unc).sort()).toEqual(['collected', 'lat', 'lon'])
    expect(p.weather).toBeNull()
    expect(ja.lane.total).toBe(2)
  })
})

describe('honest data_mode', () => {
  it('is live with real rows only and sample_mixed once the sample lane exists', async () => {
    const real = await makeShop('Real Shop')
    expect(await globalDataMode(db)).toBe('live')

    const seeded = await seedSample(db, new Date('2026-11-29T08:00:00Z'))
    expect(seeded.shops).toHaveLength(8)
    expect(seeded.customers).toBe(15)
    expect(seeded.visits).toBeGreaterThan(20)
    expect(await globalDataMode(db)).toBe('sample_mixed')

    const [realRow] = await db.select().from(shops).where(eq(shops.code, real.shop.code))
    expect(await shopDataMode(db, realRow)).toBe('live')
    const [sampleRow] = await db.select().from(shops).where(eq(shops.code, seeded.shops[0].code))
    const dash = await dashboard(db, sampleRow, new Date('2026-11-29T08:00:00Z'))
    expect(dash.data_mode).toBe('sample_mixed')
    expect(dash.today.stamps).toBeGreaterThan(0)
    // "via a neighbour" only ever appears on a customer's first visit
    const f = await feed(db, sampleRow, null)
    for (const item of f.items) if (item.from_shop) expect(item.visit_number).toBe(1)
    expect(f.items.some((i) => i.from_shop)).toBe(true)
    const sb = await scoreboard(db, sampleRow, new Date('2026-11-29T08:00:00Z'))
    expect(sb.data_mode).toBe('sample_mixed')
    expect(sb.show_ratio).toBe(false) // no messages yet: counts only

    await resetData(db, 'sample')
    expect(await globalDataMode(db)).toBe('live')
    expect((await db.select().from(shops)).map((s) => s.name)).toEqual(['Real Shop'])
  })

  it('sample shops never get a phone number in their WhatsApp link', async () => {
    const seeded = await seedSample(db)
    const j = await join(db, { shop_code: seeded.shops[0].code, phone: PHONE, language: 'en', consent: false })
    const custId = (await db.select().from(visits).where(eq(visits.isSample, false)))[0].customerId
    const card = await passportShopCard(db, custId, seeded.shops[0].code)
    expect(card.whatsapp_url.startsWith('https://wa.me/?text=')).toBe(true)
    expect(j.shop.is_sample).toBe(true)
  })
})

describe('route handlers', () => {
  it('POST /api/join returns JSON and errors as { error, message }', async () => {
    const { POST } = await import('../app/api/join/route')
    const { shop } = await makeShop()
    const ok = await POST(new Request('http://x/api/join', { method: 'POST', body: JSON.stringify({ shop_code: shop.code, phone: PHONE, language: 'en', consent: true }) }))
    expect(ok.status).toBe(200)
    const body = await ok.json()
    expect(body.stamp.already_today).toBe(false)
    expect(body.consent.whatsapp_offers).toBe(true)

    const bad = await POST(new Request('http://x/api/join', { method: 'POST', body: JSON.stringify({ shop_code: shop.code, phone: '123', language: 'en' }) }))
    expect(bad.status).toBe(400)
    expect(await bad.json()).toMatchObject({ error: 'invalid_phone' })

    const notJson = await POST(new Request('http://x/api/join', { method: 'POST', body: 'nope' }))
    expect(await notJson.json()).toMatchObject({ error: 'invalid_json' })
  })

  it('merchant routes need a valid X-Merchant-Token', async () => {
    const { GET } = await import('../app/api/merchant/dashboard/route')
    const r = await makeShop()
    expect((await GET(new Request('http://x/api/merchant/dashboard'))).status).toBe(401)
    expect((await GET(new Request('http://x/api/merchant/dashboard', { headers: { 'x-merchant-token': 'wrong' } }))).status).toBe(401)
    const ok = await GET(new Request('http://x/api/merchant/dashboard', { headers: { 'x-merchant-token': r.merchant_token } }))
    expect(ok.status).toBe(200)
    expect((await ok.json()).data_mode).toBe('live')
  })

  it('dev routes do not exist without DEV_TOKEN and need the right token with it', async () => {
    const { POST } = await import('../app/api/dev/seed/route')
    const saved = process.env.DEV_TOKEN
    delete process.env.DEV_TOKEN
    expect((await POST(new Request('http://x/api/dev/seed', { method: 'POST' }))).status).toBe(404)
    process.env.DEV_TOKEN = 'test-dev-token-123'
    expect((await POST(new Request('http://x/api/dev/seed', { method: 'POST', headers: { 'x-dev-token': 'nope' } }))).status).toBe(401)
    const ok = await POST(new Request('http://x/api/dev/seed', { method: 'POST', headers: { 'x-dev-token': 'test-dev-token-123' } }))
    expect(ok.status).toBe(200)
    if (saved === undefined) delete process.env.DEV_TOKEN
    else process.env.DEV_TOKEN = saved
  })

  it('GET /api/health says not_configured without DATABASE_URL', async () => {
    const { GET } = await import('../app/api/health/route')
    const saved = process.env.DATABASE_URL
    delete process.env.DATABASE_URL
    const res = await GET()
    expect(res.status).toBe(503)
    expect(await res.json()).toMatchObject({ status: 'degraded', db: 'not_configured' })
    if (saved !== undefined) process.env.DATABASE_URL = saved
  })
})
