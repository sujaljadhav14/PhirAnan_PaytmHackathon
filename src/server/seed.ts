import 'server-only'
import { and, eq, inArray, notExists, sql } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from './db/client'
import { consents, customers, lanes, shops, visits } from './db/schema'
import { createVisit } from './services/stamping'
import { randomShopCode, randomToken, sha256 } from './services/tokens'
import { grantConsent } from './services/consent'

// SAMPLE DATA ONLY (CLAUDE.md rule 1). Every row created here has is_sample = true
// (lanes, shops, customers, visits); consents and rewards belong to sample customers
// and are deleted with them. The UI shows "SAMPLE DATA — not real customers" while
// any of it is in a response. Names are made up; phone numbers follow the obviously
// fake pattern 90000000NN and are never put in a wa.me link (sample shops and
// customers always get a numberless link).

const SAMPLE_SHOPS = [
  { name: 'Sharma Tea Stall', category: 'tea', reward: 'Free cutting chai on the 5th visit', dLat: 0.0006, dLon: -0.0005 },
  { name: 'Meena Bakery', category: 'bakery', reward: 'Free jeera biscuit pack on the 5th visit', dLat: -0.0005, dLon: 0.0002 },
  { name: 'Ravi Juice', category: 'juice', reward: 'Free small mosambi juice on the 5th visit', dLat: 0.0002, dLon: 0.0008 },
  { name: 'Lakshmi Salon', category: 'salon', reward: 'Free head massage on the 5th visit', dLat: -0.0011, dLon: -0.0009 },
  { name: 'Joseph Tailors', category: 'tailor', reward: 'Free button fixing on the 5th visit', dLat: 0.0012, dLon: 0.0013 },
  { name: 'Corner Cafe', category: 'cafe', reward: 'Free cookie on the 5th visit', dLat: 0.0019, dLon: -0.0002 },
  { name: 'Anand Snacks', category: 'snacks', reward: 'Free vada pav on the 5th visit', dLat: -0.0016, dLon: 0.0005 },
  { name: 'Fix-It Repair', category: 'repair', reward: 'Free screen guard fitting on the 5th visit', dLat: 0.0004, dLon: 0.0021 },
] as const

const SAMPLE_CUSTOMERS = [
  ['Priya', 'hi'], ['Rahul', 'en'], ['Ananya', 'en'], ['Amit', 'hi'], ['Deepa', 'mr'],
  ['Sunita', 'mr'], ['Vikas', 'hi'], ['Kiran', 'en'], ['Meera', 'mr'], ['Arjun', 'en'],
  ['Neha', 'hi'], ['Farah', 'en'], ['Sanjay', 'mr'], ['Pooja', 'hi'],
] as const

/** Deterministic pseudo-random numbers so every seed gives the same sample lane. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

/** Remove sample rows (scope 'sample') or everything (scope 'all'). */
export async function resetData(db: Db, scope: 'sample' | 'all' = 'sample') {
  if (scope === 'all') {
    await db.execute(
      sql`truncate table nudges, agent_runs, rewards, specials, consents, visits, quests, weather_cache, customers, shops, lanes restart identity cascade`
    )
    return { scope, ok: true }
  }
  await db.delete(visits).where(eq(visits.isSample, true))
  await db.delete(customers).where(eq(customers.isSample, true)) // cascades consents, rewards, nudges
  await db.delete(shops).where(eq(shops.isSample, true)) // cascades their visits, specials, runs
  // A sample lane stays if a real shop has since joined it.
  await db
    .delete(lanes)
    .where(and(eq(lanes.isSample, true), notExists(db.select({ id: shops.id }).from(shops).where(eq(shops.laneId, lanes.id)))))
  return { scope, ok: true }
}

/**
 * One sample lane (Marol, from config.dev) with 8 shops, 15 customers and about
 * 40 visits over the last 28 days, some of them today. Re-seeding replaces the old sample.
 * Returns the sample shops' merchant tokens so the demo can open their dashboards.
 */
export async function seedSample(db: Db, now: Date = new Date()) {
  await resetData(db, 'sample')
  const rand = rng(20261129)
  const center = config.dev.seedCenter

  const [lane] = await db
    .insert(lanes)
    .values({ name: config.dev.seedLaneName, centerLat: center.lat, centerLon: center.lon, isSample: true })
    .returning()

  const shopRows: { id: number; code: string; name: string; merchantToken: string }[] = []
  for (const s of SAMPLE_SHOPS) {
    const merchantToken = randomToken()
    const [row] = await db
      .insert(shops)
      .values({
        code: randomShopCode(),
        name: s.name,
        category: s.category,
        lat: center.lat + s.dLat,
        lon: center.lon + s.dLon,
        laneId: lane.id,
        laneOptIn: true,
        rewardText: s.reward,
        rewardAfter: config.stamps.rewardAfterDefault,
        whatsappPhone: null,
        merchantTokenHash: sha256(merchantToken),
        isSample: true,
      })
      .returning()
    shopRows.push({ id: row.id, code: row.code, name: row.name, merchantToken })
  }

  const customerRows: { id: number }[] = []
  for (let i = 0; i < SAMPLE_CUSTOMERS.length; i++) {
    const [name, language] = SAMPLE_CUSTOMERS[i]
    const [row] = await db
      .insert(customers)
      .values({
        tokenHash: sha256(randomToken()),
        phone: `${config.app.countryCode}90000000${String(i + 10).padStart(2, '0')}`,
        name,
        language,
        isSample: true,
      })
      .returning()
    customerRows.push({ id: row.id })
  }

  // Visits: the first three shops are the busy ones. Afternoons (3-5 PM) are quieter
  // so the slow-hour window is visible to the agent later.
  const busy = shopRows.slice(0, 3)
  const hours = [8, 9, 10, 11, 12, 13, 17, 18, 19, 20, 15, 16]
  let made = 0
  for (const c of customerRows) {
    const nVisits = 1 + Math.floor(rand() * 4)
    for (let k = 0; k < nVisits; k++) {
      const shop = k === 0 || rand() < 0.7 ? busy[0] : busy[1 + Math.floor(rand() * 2)]
      const daysAgo = Math.floor(rand() * 28)
      const hour = hours[Math.floor(rand() * (rand() < 0.85 ? 10 : 12))]
      const at = new Date(now.getTime() - daysAgo * 86_400_000)
      at.setUTCHours(hour - 5, Math.floor(rand() * 60), 0, 0) // IST = UTC+5:30, close enough for sample hours
      if (at > now) continue
      const r = await createVisit(db, { shopId: shop.id, customerId: c.id, source: 'scan', at, isSample: true })
      if (!r.alreadyToday) made++
    }
  }
  // A few stamps today so the dashboard is not empty.
  const earlierToday = (mins: number) => new Date(now.getTime() - mins * 60_000)
  for (const [i, mins] of [[0, 95], [1, 40]] as const) {
    const r = await createVisit(db, { shopId: busy[0].id, customerId: customerRows[i].id, source: 'scan', at: earlierToday(mins), isSample: true })
    if (!r.alreadyToday) made++
  }
  // One new customer today who came through Meena Bakery's link. "Via a neighbour" is
  // only ever set on a customer's FIRST visit to a shop, so this is a fresh customer.
  const [newcomer] = await db
    .insert(customers)
    .values({
      tokenHash: sha256(randomToken()),
      phone: `${config.app.countryCode}9000000098`,
      name: 'Isha',
      language: 'hi',
      isSample: true,
    })
    .returning()
  customerRows.push({ id: newcomer.id })
  await createVisit(db, { shopId: busy[0].id, customerId: newcomer.id, source: 'scan', at: earlierToday(12), fromShopId: busy[1].id, isSample: true })
  made++

  // Consent to WhatsApp offers from Sharma Tea Stall for about two in three customers.
  for (const c of customerRows) if (rand() < 0.65) await grantConsent(db, c.id, busy[0].id, now)

  const [{ n: consentCount }] = await db
    .select({ n: sql<number>`count(*)` })
    .from(consents)
    .where(inArray(consents.customerId, customerRows.map((c) => c.id)))

  return {
    lane: { id: lane.id, name: lane.name },
    shops: shopRows.map((s) => ({ code: s.code, name: s.name, merchant_token: s.merchantToken })),
    customers: customerRows.length,
    visits: made,
    consents: Number(consentCount),
    note: 'SAMPLE DATA — not real customers. All rows are flagged is_sample.',
  }
}
