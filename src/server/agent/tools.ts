import 'server-only'
import { and, desc, eq, gt, gte, inArray, isNull, lte, ne } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from '../db/client'
import { consents, customers, lanes, nudges, shops, specials, visits } from '../db/schema'
import { distanceM } from '../services/geo'
import { laneWeather } from '../services/weather'
import { daysBetween, localDate } from '../services/time'

// Agent tools (docs/AGENT.md §3). Each looks at ONE shop's own data, is read-only and
// returns small JSON. Consent and cooldown are enforced HERE, in code: the LLM can only
// ever see customers that list_candidates already cleared.

export type ShopRow = typeof shops.$inferSelect
const DAY_MS = 86_400_000
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Hour (0–23) and weekday in Asia/Kolkata. */
export function localHourAndDay(at: Date): { hour: number; weekday: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: config.app.timezone, hour: '2-digit', hourCycle: 'h23', weekday: 'short' }).formatToParts(at)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Sun'
  return { hour, weekday: WEEKDAYS.indexOf(wd) }
}

export function fmtHour(h: number): string {
  const hr = ((h + 11) % 12) + 1
  return `${hr} ${h < 12 ? 'AM' : 'PM'}`
}

export function fmtWindow(from: number, to: number): string {
  const a = fmtHour(from)
  const b = fmtHour(to % 24)
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`
}

function mode(values: number[]): number | null {
  if (!values.length) return null
  const counts = new Map<number, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0][0]
}

export interface Candidate {
  customer_id: number
  first_name: string | null
  language: 'en' | 'hi' | 'mr'
  visits: number
  last_visit_days: number
  usual_hour: number | null
  usual_weekday: string | null
  stamps_to_reward: number // stamps still needed for the shop's reward (from reward_after)
}

/** Customers with ACTIVE consent at this shop and no message in the cooldown window. */
export async function listCandidates(db: Db, shop: ShopRow, now: Date) {
  const consenting = await db
    .select({ id: consents.customerId })
    .from(consents)
    .where(and(eq(consents.shopId, shop.id), isNull(consents.revokedAt)))
  const consentIds = consenting.map((c) => c.id)
  if (!consentIds.length) return { candidates: [] as Candidate[], consenting: 0, in_cooldown: 0 }

  const cooldownFrom = new Date(now.getTime() - config.agent.customerCooldownDays * DAY_MS)
  const recent = await db
    .select({ id: nudges.customerId })
    .from(nudges)
    .where(
      and(
        eq(nudges.shopId, shop.id),
        inArray(nudges.customerId, consentIds),
        inArray(nudges.status, ['proposed', 'opened']),
        gte(nudges.createdAt, cooldownFrom)
      )
    )
  const cooling = new Set(recent.map((r) => r.id))
  const eligible = consentIds.filter((id) => !cooling.has(id))
  if (!eligible.length) return { candidates: [] as Candidate[], consenting: consentIds.length, in_cooldown: cooling.size }

  const rows = await db
    .select({ customerId: visits.customerId, at: visits.visitedAt, name: customers.name, language: customers.language })
    .from(visits)
    .innerJoin(customers, eq(customers.id, visits.customerId))
    .where(and(eq(visits.shopId, shop.id), inArray(visits.customerId, eligible)))
  const byCustomer = new Map<number, { name: string | null; language: string; at: Date[] }>()
  for (const r of rows) {
    const e = byCustomer.get(r.customerId) ?? { name: r.name, language: r.language, at: [] }
    e.at.push(new Date(r.at))
    byCustomer.set(r.customerId, e)
  }
  const candidates: Candidate[] = [...byCustomer.entries()].map(([id, e]) => {
    const last = e.at.reduce((m, d) => (d > m ? d : m), e.at[0])
    const hd = e.at.map(localHourAndDay)
    const wd = mode(hd.map((x) => x.weekday))
    return {
      customer_id: id,
      first_name: e.name?.trim().split(/\s+/)[0] ?? null,
      language: (['en', 'hi', 'mr'].includes(e.language) ? e.language : 'en') as Candidate['language'],
      visits: e.at.length,
      last_visit_days: daysBetween(last, now),
      usual_hour: mode(hd.map((x) => x.hour)),
      usual_weekday: wd === null ? null : WEEKDAYS[wd],
      stamps_to_reward: shop.rewardAfter - (e.at.length % shop.rewardAfter),
    }
  })
  candidates.sort((a, b) => b.visits * 2 + b.last_visit_days / 3 - (a.visits * 2 + a.last_visit_days / 3))
  return { candidates: candidates.slice(0, config.agent.candidateLimit), consenting: consentIds.length, in_cooldown: cooling.size }
}

/** Last 10 visit dates at THIS shop for one cleared candidate. */
export async function customerHistory(db: Db, shop: ShopRow, customerId: number) {
  const rows = await db
    .select({ d: visits.localDate })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), eq(visits.customerId, customerId)))
    .orderBy(desc(visits.visitedAt))
    .limit(10)
  return { customer_id: customerId, visit_dates: rows.map((r) => r.d) }
}

export interface SlowHours {
  slowest_window: string | null
  slow_from_hour: number | null
  slow_to_hour: number | null
  visits_by_hour: Record<string, number>
  n_visits: number
  days: number
  note: string | null
}

/** Quietest window of slow_window_hours within the shop's observed hours (last 28 days). */
export async function slowHours(db: Db, shop: ShopRow, now: Date): Promise<SlowHours> {
  const from = new Date(now.getTime() - config.agent.historyDays * DAY_MS)
  const rows = await db
    .select({ at: visits.visitedAt })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), gte(visits.visitedAt, from)))
  const byHour: Record<string, number> = {}
  const hours = rows.map((r) => localHourAndDay(new Date(r.at)).hour)
  for (const h of hours) byHour[h] = (byHour[h] ?? 0) + 1
  const base = { visits_by_hour: byHour, n_visits: rows.length, days: config.agent.historyDays }
  if (rows.length < config.agent.minVisitsForSlowWindow) {
    return { ...base, slowest_window: null, slow_from_hour: null, slow_to_hour: null, note: 'too few visits to call a slow window' }
  }
  // Opening hours = the middle 90% of stamp hours, so a stray late-night stamp does not
  // make the empty night hours look like the "quietest" time.
  const sorted = [...hours].sort((a, b) => a - b)
  const trim = Math.floor(sorted.length * config.agent.openHoursTrim)
  const lo = sorted[trim]
  const hi = sorted[sorted.length - 1 - trim]
  const w = config.agent.slowWindowHours
  let best: { start: number; sum: number } | null = null
  for (let s = lo; s + w - 1 <= hi; s++) {
    let sum = 0
    for (let k = 0; k < w; k++) sum += byHour[s + k] ?? 0
    if (!best || sum < best.sum) best = { start: s, sum }
  }
  if (!best) return { ...base, slowest_window: null, slow_from_hour: null, slow_to_hour: null, note: 'opening hours too short to find a window' }
  return { ...base, slowest_window: fmtWindow(best.start, best.start + w), slow_from_hour: best.start, slow_to_hour: best.start + w, note: null }
}

export interface WeatherTool {
  available: boolean
  rain_window: string | null
  max_precip_probability: number | null
  rain_mention_allowed: boolean
  source: 'open-meteo' | null
}

export async function weatherTool(db: Db, shop: ShopRow, now: Date): Promise<WeatherTool> {
  const [lane] = await db.select().from(lanes).where(eq(lanes.id, shop.laneId)).limit(1)
  const w = lane ? await laneWeather(db, lane, now) : null
  if (!w) return { available: false, rain_window: null, max_precip_probability: null, rain_mention_allowed: false, source: null }
  const allowed =
    Boolean(w.rain_window) &&
    w.max_precip_probability >= config.agent.rainProbabilityThreshold &&
    (config.agent.rainMentionCategories as readonly string[]).includes(shop.category)
  return { available: true, rain_window: w.rain_window, max_precip_probability: w.max_precip_probability, rain_mention_allowed: allowed, source: 'open-meteo' }
}

export interface Neighbour {
  shop_id: number
  code: string
  name: string
  category: string
  distance_m: number
  complementary: boolean
  reward_text: string
  link: string
}

/** Opted-in shops within neighbour_radius_m; complementary per config, both directions. */
export async function neighbourShops(db: Db, shop: ShopRow, baseUrl: string): Promise<Neighbour[]> {
  const others = await db.select().from(shops).where(and(eq(shops.laneOptIn, true), ne(shops.id, shop.id)))
  const comp = config.complementaryCategories
  return others
    .map((o) => ({ o, d: distanceM(shop, o) }))
    .filter(({ d }) => d <= config.lane.neighbourRadiusM)
    .sort((a, b) => a.d - b.d)
    .map(({ o, d }) => ({
      shop_id: o.id,
      code: o.code,
      name: o.name,
      category: o.category,
      distance_m: d,
      complementary: (comp[shop.category] ?? []).includes(o.category) || (comp[o.category] ?? []).includes(shop.category),
      reward_text: o.rewardText,
      link: `${baseUrl}/j/${o.code}?from=${shop.code}`,
    }))
}

export async function todaysSpecial(db: Db, shop: ShopRow, now: Date): Promise<string | null> {
  const [row] = await db
    .select({ text: specials.text })
    .from(specials)
    .where(and(eq(specials.shopId, shop.id), eq(specials.localDate, localDate(now))))
    .orderBy(desc(specials.createdAt))
    .limit(1)
  return row?.text ?? null
}

/** Outcome memory, in context only (no training): did the customer come back within the window? */
export async function recentNudges(db: Db, shop: ShopRow, now: Date) {
  const from = new Date(now.getTime() - config.agent.recentNudgeDays * DAY_MS)
  const windowMs = config.scoreboard.returnWindowDays * DAY_MS
  const rows = await db
    .select({ kind: nudges.kind, status: nudges.status, customerId: nudges.customerId, decidedAt: nudges.decidedAt })
    .from(nudges)
    .where(and(eq(nudges.shopId, shop.id), gte(nudges.createdAt, from), inArray(nudges.status, ['opened', 'dismissed'])))
  const out = []
  for (const r of rows) {
    let cameBack: boolean | null = null
    if (r.status === 'opened' && r.decidedAt) {
      const [v] = await db
        .select({ id: visits.id })
        .from(visits)
        .where(
          and(
            eq(visits.shopId, shop.id),
            eq(visits.customerId, r.customerId),
            gt(visits.visitedAt, r.decidedAt),
            lte(visits.visitedAt, new Date(r.decidedAt.getTime() + windowMs))
          )
        )
        .limit(1)
      cameBack = Boolean(v)
    }
    out.push({ kind: r.kind, status: r.status, came_back_within_window: cameBack })
  }
  const opened = out.filter((o) => o.status === 'opened')
  return {
    nudges: out,
    opened: opened.length,
    came_back: opened.filter((o) => o.came_back_within_window).length,
    enough_history: opened.length >= config.scoreboard.minMessagesToShowRatio,
  }
}
