import 'server-only'
import { and, asc, count, desc, eq, gt, gte, isNotNull, isNull, lte, sql } from 'drizzle-orm'
import { config } from '@/src/config'
import type { OnboardBody, UpdateShopBody } from '@/src/lib/contract'
import type { Db } from '../db/client'
import { agentRuns, customers, consents, lanes, nudges, rewards, shops, specials, visits } from '../db/schema'
import { ApiError } from '../http'
import { shopDataMode } from './data-mode'
import { findNearestLane } from './lane'
import { customerLabel, feedLabel, normaliseIndianMobile } from './phone'
import { parseUpiQr, isValidUpiId, maskUpiId } from './upi-parser'
import { daysBetween, localDate, localDateDaysAgo } from './time'
import { customerRef, randomShopCode, randomToken, sha256 } from './tokens'
import { publicShop } from './customer'

type ShopRow = typeof shops.$inferSelect
const MAX_CODE_ATTEMPTS = 8
const FEED_LIMIT = 30

/** Merchant's own view of the shop: masked UPI ID, never the token hash. */
export async function merchantShop(db: Db, shop: ShopRow) {
  return {
    ...(await publicShop(db, shop)),
    lat: shop.lat,
    lon: shop.lon,
    upi_id_masked: shop.upiId ? maskUpiId(shop.upiId) : null,
    whatsapp_set: Boolean(shop.whatsappPhone),
    lane_opt_in: shop.laneOptIn,
  }
}

/**
 * POST /api/merchant/onboard. The UPI QR is parsed on the server: only upi://pay,
 * only pa and pn. The shop name is whatever the merchant typed (editable after scan).
 */
export async function onboard(db: Db, body: OnboardBody, baseUrl: string) {
  let upiId: string | null = null
  let upiName: string | null = null
  if (body.upi_uri) {
    const parsed = parseUpiQr(body.upi_uri)
    if (!parsed) throw new ApiError(400, 'invalid_upi_qr', 'This is not a UPI payment QR. Try again or type the details.')
    upiId = parsed.pa
    upiName = parsed.pn || null
  } else if (body.upi_id) {
    if (!isValidUpiId(body.upi_id)) throw new ApiError(400, 'invalid_upi_id', 'Enter a UPI ID like shop@upi.')
    upiId = body.upi_id.trim()
    upiName = body.upi_name || null
  }

  let whatsappPhone: string | null = null
  if (body.whatsapp_phone) {
    whatsappPhone = normaliseIndianMobile(body.whatsapp_phone)
    if (!whatsappPhone) throw new ApiError(400, 'invalid_phone', 'Enter a valid 10-digit WhatsApp number.')
  }

  // Join the nearest lane within lane.join_radius_m, else start a new lane here.
  let lane = await findNearestLane(db, body)
  if (!lane) {
    ;[lane] = await db
      .insert(lanes)
      .values({ name: body.lane_name || `${body.name} lane`, centerLat: body.lat, centerLon: body.lon })
      .returning()
  }

  const merchantToken = randomToken()
  let shop: ShopRow | undefined
  for (let i = 0; i < MAX_CODE_ATTEMPTS && !shop; i++) {
    ;[shop] = await db
      .insert(shops)
      .values({
        code: randomShopCode(),
        name: body.name,
        category: body.category,
        upiId,
        upiName,
        lat: body.lat,
        lon: body.lon,
        laneId: lane.id,
        laneOptIn: body.lane_opt_in,
        rewardText: body.reward_text,
        rewardAfter: body.reward_after,
        whatsappPhone,
        merchantTokenHash: sha256(merchantToken),
      })
      .onConflictDoNothing({ target: shops.code })
      .returning()
  }
  if (!shop) throw new ApiError(500, 'code_collision', 'Could not create a shop code. Please try again.')

  return {
    shop: await merchantShop(db, shop),
    merchant_token: merchantToken,
    join_url: `${baseUrl}/j/${shop.code}`,
  }
}

/** PATCH /api/merchant/me — the merchant edits their own shop (name, category, reward, WhatsApp, lane). */
export async function updateShop(db: Db, shop: ShopRow, body: UpdateShopBody) {
  const set: Partial<typeof shops.$inferInsert> = {}
  if (body.name !== undefined) set.name = body.name
  if (body.category !== undefined) set.category = body.category
  if (body.reward_text !== undefined) set.rewardText = body.reward_text
  if (body.reward_after !== undefined) set.rewardAfter = body.reward_after
  if (body.lane_opt_in !== undefined) set.laneOptIn = body.lane_opt_in
  if (body.whatsapp_phone !== undefined) {
    if (body.whatsapp_phone.trim() === '') set.whatsappPhone = null
    else {
      const phone = normaliseIndianMobile(body.whatsapp_phone)
      if (!phone) throw new ApiError(400, 'invalid_phone', 'Enter a valid 10-digit WhatsApp number, or leave it empty.')
      set.whatsappPhone = phone
    }
  }
  if (Object.keys(set).length === 0) return merchantShop(db, shop)
  const [updated] = await db.update(shops).set(set).where(eq(shops.id, shop.id)).returning()
  return merchantShop(db, updated)
}

/** GET /api/merchant/dashboard */
export async function dashboard(db: Db, shop: ShopRow, now: Date = new Date()) {
  const today = localDate(now)
  const weekFrom = localDateDaysAgo(6, now)

  const todayRows = await db
    .select({ customerId: visits.customerId, id: visits.id })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), eq(visits.localDate, today)))
  // New today = this was the customer's first ever visit to this shop.
  let newCustomers = 0
  for (const r of todayRows) {
    const [prev] = await db
      .select({ n: count() })
      .from(visits)
      .where(and(eq(visits.shopId, shop.id), eq(visits.customerId, r.customerId), sql`${visits.localDate} < ${today}`))
    if (Number(prev?.n ?? 0) === 0) newCustomers++
  }

  const [week] = await db
    .select({ stamps: count(), unique: sql<number>`count(distinct ${visits.customerId})` })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), gte(visits.localDate, weekFrom)))

  const [special] = await db
    .select()
    .from(specials)
    .where(and(eq(specials.shopId, shop.id), eq(specials.localDate, today)))
    .orderBy(desc(specials.createdAt))
    .limit(1)

  const [run] = await db.select().from(agentRuns).where(eq(agentRuns.shopId, shop.id)).orderBy(desc(agentRuns.startedAt)).limit(1)

  return {
    shop: await merchantShop(db, shop),
    today: { stamps: todayRows.length, new_customers: newCustomers, repeat_customers: todayRows.length - newCustomers },
    week: {
      stamps: Number(week?.stamps ?? 0),
      unique_customers: Number(week?.unique ?? 0),
      repeat_customers: await regularsCount(db, shop.id),
    },
    special: special ? { date: special.localDate, text: special.text } : null,
    // Phase 5 fills runs and proposals; the latest stored run is returned as is.
    latest_run: run
      ? { id: run.id, mode: run.mode, fallback_used: run.fallbackUsed, trace: run.traceJson, proposals: [] as unknown[] }
      : null,
    data_mode: await shopDataMode(db, shop),
  }
}

/** Customers with 2 or more visits at this shop ("regulars"). */
async function regularsCount(db: Db, shopId: number): Promise<number> {
  const rows = await db
    .select({ c: visits.customerId })
    .from(visits)
    .where(eq(visits.shopId, shopId))
    .groupBy(visits.customerId)
    .having(sql`count(*) >= 2`)
  return rows.length
}

/** GET /api/merchant/feed?since=<iso> — newest first; the UI polls every 3 s. */
export async function feed(db: Db, shop: ShopRow, since: Date | null) {
  const fromShop = sql<string | null>`(select name from shops fs where fs.id = ${visits.fromShopId})`
  const visitNumber = sql<number>`(select count(*) from visits v2 where v2.shop_id = ${visits.shopId} and v2.customer_id = ${visits.customerId} and v2.visited_at <= ${visits.visitedAt})`
  const rows = await db
    .select({
      id: visits.id,
      at: visits.visitedAt,
      source: visits.source,
      isSample: visits.isSample,
      name: customers.name,
      phone: customers.phone,
      fromShop,
      visitNumber,
    })
    .from(visits)
    .innerJoin(customers, eq(customers.id, visits.customerId))
    .where(since ? and(eq(visits.shopId, shop.id), gt(visits.visitedAt, since)) : eq(visits.shopId, shop.id))
    .orderBy(desc(visits.visitedAt))
    .limit(FEED_LIMIT)

  return {
    items: rows.map((r) => ({
      visit_id: r.id,
      customer_label: feedLabel(r.name, r.phone),
      at: new Date(r.at).toISOString(),
      source: r.source,
      visit_number: Number(r.visitNumber),
      from_shop: r.fromShop,
      is_sample: r.isSample,
    })),
    server_time: new Date().toISOString(),
  }
}

/** POST /api/merchant/special — "Today at my shop" (latest per shop and day wins). */
export async function setSpecial(db: Db, shop: ShopRow, text: string, now: Date = new Date()) {
  const date = localDate(now)
  await db.insert(specials).values({ shopId: shop.id, localDate: date, text, createdAt: now })
  return { date, text }
}

/** GET /api/merchant/customers — masked labels and an opaque per-shop ref. */
export async function customerList(db: Db, shop: ShopRow, now: Date = new Date()) {
  const rows = await db
    .select({
      id: customers.id,
      name: customers.name,
      phone: customers.phone,
      visits: count(visits.id),
      last: sql<string>`max(${visits.visitedAt})`,
    })
    .from(visits)
    .innerJoin(customers, eq(customers.id, visits.customerId))
    .where(eq(visits.shopId, shop.id))
    .groupBy(customers.id)
    .orderBy(desc(sql`max(${visits.visitedAt})`))

  const active = await db
    .select({ c: consents.customerId })
    .from(consents)
    .where(and(eq(consents.shopId, shop.id), isNull(consents.revokedAt)))
  const activeSet = new Set(active.map((a) => a.c))
  const due = await db
    .select({ c: rewards.customerId })
    .from(rewards)
    .where(and(eq(rewards.shopId, shop.id), isNull(rewards.givenAt)))
  const dueSet = new Set(due.map((d) => d.c))

  return rows.map((r) => ({
    customer_ref: customerRef(shop.merchantTokenHash, r.id),
    customer_label: customerLabel(r.name, r.phone),
    visits: Number(r.visits),
    last_visit_days: daysBetween(new Date(r.last), now),
    consent_active: activeSet.has(r.id),
    reward_due: dueSet.has(r.id),
  }))
}

/** POST /api/merchant/rewards/given (Tier B) — marks the oldest open reward as given. */
export async function markRewardGiven(db: Db, shop: ShopRow, ref: string) {
  const ids = await db.selectDistinct({ c: visits.customerId }).from(visits).where(eq(visits.shopId, shop.id))
  const match = ids.find((r) => customerRef(shop.merchantTokenHash, r.c) === ref)
  if (!match) throw new ApiError(404, 'customer_not_found', 'Customer not found.')
  const [open] = await db
    .select()
    .from(rewards)
    .where(and(eq(rewards.shopId, shop.id), eq(rewards.customerId, match.c), isNull(rewards.givenAt)))
    .orderBy(asc(rewards.earnedAt))
    .limit(1)
  if (!open) throw new ApiError(409, 'no_reward_due', 'No reward is due for this customer.')
  await db.update(rewards).set({ givenAt: new Date() }).where(eq(rewards.id, open.id))
  return { ok: true }
}

/**
 * GET /api/merchant/scoreboard. Honest wording: "came back within N days of a
 * message", never "caused". Below min_messages_to_show_ratio, show counts only.
 */
export async function scoreboard(db: Db, shop: ShopRow, now: Date = new Date()) {
  const weekFrom = localDateDaysAgo(6, now)
  const [week] = await db
    .select({ stamps: count(), unique: sql<number>`count(distinct ${visits.customerId})` })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), gte(visits.localDate, weekFrom)))

  const opened = await db
    .select({ customerId: nudges.customerId, decidedAt: nudges.decidedAt })
    .from(nudges)
    .where(and(eq(nudges.shopId, shop.id), eq(nudges.status, 'opened'), isNotNull(nudges.decidedAt)))

  const windowMs = config.scoreboard.returnWindowDays * 24 * 60 * 60 * 1000
  let returned = 0
  for (const n of opened) {
    const from = new Date(n.decidedAt as Date)
    const to = new Date(from.getTime() + windowMs)
    const [v] = await db
      .select({ id: visits.id })
      .from(visits)
      .where(and(eq(visits.shopId, shop.id), eq(visits.customerId, n.customerId), gt(visits.visitedAt, from), lte(visits.visitedAt, to)))
      .limit(1)
    if (v) returned++
  }

  const [viaNeighbour] = await db
    .select({ n: count() })
    .from(visits)
    .where(and(eq(visits.shopId, shop.id), isNotNull(visits.fromShopId), gte(visits.localDate, weekFrom)))

  const dataMode = await shopDataMode(db, shop)
  return {
    stamps_week: Number(week?.stamps ?? 0),
    unique_customers: Number(week?.unique ?? 0),
    repeat_customers: await regularsCount(db, shop.id),
    messages_opened: opened.length,
    returned_within_7d: returned,
    new_via_neighbour: Number(viaNeighbour?.n ?? 0),
    show_ratio: opened.length >= config.scoreboard.minMessagesToShowRatio,
    notes: {
      returned: `Visited within ${config.scoreboard.returnWindowDays} days after a message was opened. Not proof the message caused the visit.`,
      sample: dataMode === 'sample_mixed' ? 'Includes sample data, not real customers.' : null,
    },
    data_mode: dataMode,
  }
}
