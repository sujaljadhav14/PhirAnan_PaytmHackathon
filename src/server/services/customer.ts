import 'server-only'
import { and, count, desc, eq, inArray, max } from 'drizzle-orm'
import { config } from '@/src/config'
import type { JoinBody } from '@/src/lib/contract'
import { buildWaUrl } from '@/src/lib/wa'
import type { Db } from '../db/client'
import { customers, lanes, nudges, quests, shops, visits } from '../db/schema'
import { ApiError } from '../http'
import { findCustomerByToken } from '../auth'
import { grantConsent, hasActiveConsent } from './consent'
import { shopsDataMode } from './data-mode'
import { distanceM } from './geo'
import { currentLaneForCustomer, laneProgress, laneShopsForCustomer, weeklyLaneShopsVisited } from './lane'
import { normaliseIndianMobile } from './phone'
import { createVisit, rewardProgress, visitCount } from './stamping'
import { daysBetween, weekStart } from './time'
import { laneWeather } from './weather'
import { randomToken, sha256 } from './tokens'

type ShopRow = typeof shops.$inferSelect

export async function shopByCode(db: Db, code: string): Promise<ShopRow | null> {
  const [shop] = await db.select().from(shops).where(eq(shops.code, code.trim().toUpperCase())).limit(1)
  return shop ?? null
}

/** Public shop shape (GET /api/shops/{code}): no UPI ID, no phone, no token. */
export async function publicShop(db: Db, shop: ShopRow) {
  const [lane] = await db.select().from(lanes).where(eq(lanes.id, shop.laneId)).limit(1)
  return {
    code: shop.code,
    name: shop.name,
    category: shop.category,
    reward_text: shop.rewardText,
    reward_after: shop.rewardAfter,
    lane: { id: lane.id, name: lane.name },
    is_sample: shop.isSample,
  }
}

/**
 * POST /api/join — join and stamp in one call. Idempotent per day.
 * Consent false still gives the stamp (and no messages).
 */
export async function join(db: Db, body: JoinBody, now: Date = new Date()) {
  const shop = await shopByCode(db, body.shop_code)
  if (!shop) throw new ApiError(404, 'shop_not_found', 'This shop QR is not valid. Ask the shop for a new one.')

  // Identify the customer: a valid token, else the phone number (no OTP: unverified).
  let customer = await findCustomerByToken(db, body.customer_token)
  let customerToken = body.customer_token ?? null
  if (!customer) {
    if (!body.phone) throw new ApiError(400, 'phone_required', 'Enter your mobile number to collect a stamp.')
    const phone = normaliseIndianMobile(body.phone)
    if (!phone) throw new ApiError(400, 'invalid_phone', 'Enter a valid 10-digit Indian mobile number.')
    customerToken = randomToken()
    const tokenHash = sha256(customerToken)
    const [existing] = await db.select().from(customers).where(eq(customers.phone, phone)).limit(1)
    if (existing) {
      // Lost token: the same phone gets a new token (the old device is signed out).
      ;[customer] = await db
        .update(customers)
        .set({ tokenHash, language: body.language, name: body.name || existing.name })
        .where(eq(customers.id, existing.id))
        .returning()
    } else {
      ;[customer] = await db
        .insert(customers)
        .values({ tokenHash, phone, name: body.name || null, language: body.language })
        .returning()
    }
  }

  // Neighbour attribution: only on the customer's first visit to this shop.
  let fromShopId: number | null = null
  if (body.from && body.from.toUpperCase() !== shop.code) {
    const from = await shopByCode(db, body.from)
    if (from && (await visitCount(db, shop.id, customer.id)) === 0) fromShopId = from.id
  }

  // Generous location check: only records geo_ok, never blocks a stamp.
  const geoOk =
    body.lat !== undefined && body.lon !== undefined
      ? distanceM({ lat: body.lat, lon: body.lon }, shop) <= config.stamps.geoRadiusM
      : null

  const { visit, alreadyToday } = await createVisit(db, {
    shopId: shop.id,
    customerId: customer.id,
    source: 'scan',
    at: now,
    geoOk,
    fromShopId,
  })

  if (body.consent) await grantConsent(db, customer.id, shop.id, now)
  const consentActive = await hasActiveConsent(db, customer.id, shop.id)

  const stampCount = await visitCount(db, shop.id, customer.id)
  const pub = await publicShop(db, shop)
  const progress = await laneProgress(db, shop.laneId, customer.id)

  return {
    customer_token: customerToken,
    stamp: {
      id: visit.id,
      stamped_at: visit.visitedAt.toISOString(),
      source: visit.source,
      already_today: alreadyToday,
      geo_ok: visit.geoOk,
    },
    shop: pub,
    stamp_count_at_shop: stampCount,
    reward: {
      progress: rewardProgress(stampCount, shop.rewardAfter),
      target: shop.rewardAfter,
      text: shop.rewardText,
    },
    lane: { id: pub.lane.id, name: pub.lane.name, collected: progress.collected, total: progress.total },
    consent: { whatsapp_offers: consentActive },
    customer: { name: customer.name, language: customer.language },
  }
}

/** GET /api/passport — the customer's own lane. Uncollected shops expose coordinates only. */
export async function passport(db: Db, customerId: number, now: Date = new Date()) {
  const lane = await currentLaneForCustomer(db, customerId)
  if (!lane) throw new ApiError(404, 'no_passport', 'Scan a shop QR to start your passport.')

  const laneShops = await laneShopsForCustomer(db, lane.id, customerId)
  const ids = laneShops.map((s) => s.id)
  const stats = ids.length
    ? await db
        .select({ shopId: visits.shopId, n: count(), last: max(visits.visitedAt) })
        .from(visits)
        .where(and(eq(visits.customerId, customerId), inArray(visits.shopId, ids)))
        .groupBy(visits.shopId)
    : []
  const byShop = new Map(stats.map((s) => [s.shopId, s]))

  const pins = laneShops.map((s) => {
    const st = byShop.get(s.id)
    if (!st) return { collected: false as const, lat: s.lat, lon: s.lon }
    return {
      collected: true as const,
      code: s.code,
      name: s.name,
      lat: s.lat,
      lon: s.lon,
      visits: Number(st.n),
      last_visit: st.last ? new Date(st.last).toISOString() : null,
    }
  })
  const collected = pins.filter((p) => p.collected).length

  // Weekly quest: a stored quest for this lane and week if one exists, else the default.
  const week = weekStart(now)
  const [stored] = await db
    .select()
    .from(quests)
    .where(and(eq(quests.laneId, lane.id), eq(quests.weekStart, week)))
    .limit(1)
  const target = stored?.targetCount ?? config.lane.questTargetDefault
  const done = Math.min(await weeklyLaneShopsVisited(db, lane.id, customerId, now), target)
  const left = target - done
  // Weather (Open-Meteo, cached 30 min). The chip and the rain sentence appear only when rain is likely.
  const w = await laneWeather(db, lane, now)
  const weather =
    w && w.rain_window
      ? { summary: `Rain ${w.rain_window}`, max_precip_probability: w.max_precip_probability, window: w.rain_window, source: w.source, fetched_at: w.fetched_at }
      : null
  const quest = {
    title:
      stored?.title ??
      (left > 0 ? `Visit ${left} more shop${left === 1 ? '' : 's'} on your lane` : `Quest done: ${target} shops this week`),
    progress: done,
    target,
    // Phase 4 adds the weather sentence; without weather data the quest never mentions rain.
    reason:
      stored?.reasonText ??
      (weather
        ? `Rain is expected ${weather.window}, so a stop at a shop nearby may be welcome. Collect stamps from ${target} different shops on ${lane.name} this week. Rewards are set by the shops.`
        : `Collect stamps from ${target} different shops on ${lane.name} this week. Rewards are set by the shops.`),
    bonus_text: stored?.bonusText ?? null,
  }

  return {
    lane: { id: lane.id, name: lane.name, center: { lat: lane.centerLat, lon: lane.centerLon } },
    shops: pins,
    collected,
    total: pins.length,
    quest,
    weather,
    data_mode: await shopsDataMode(db, ids),
  }
}

/** GET /api/passport/shops/{code} — the customer's view of one shop. */
export async function passportShopCard(db: Db, customerId: number, code: string, now: Date = new Date()) {
  const shop = await shopByCode(db, code)
  if (!shop) throw new ApiError(404, 'shop_not_found', 'Shop not found.')

  const [st] = await db
    .select({ n: count(), last: max(visits.visitedAt) })
    .from(visits)
    .where(and(eq(visits.customerId, customerId), eq(visits.shopId, shop.id)))
  const visitsN = Number(st?.n ?? 0)

  // Latest message this shop opened in WhatsApp for this customer (we cannot know if it was sent).
  const [msg] = await db
    .select({ text: nudges.messageText, gloss: nudges.englishGloss, at: nudges.decidedAt })
    .from(nudges)
    .where(and(eq(nudges.customerId, customerId), eq(nudges.shopId, shop.id), eq(nudges.status, 'opened')))
    .orderBy(desc(nudges.decidedAt))
    .limit(1)

  // Sample shops never get a real number in the link (a tap must not reach a stranger).
  const waPhone = shop.isSample ? null : shop.whatsappPhone
  return {
    shop: { ...(await publicShop(db, shop)), lat: shop.lat, lon: shop.lon },
    visits: visitsN,
    // The customer's stamp card at this shop (progress 0 when never stamped).
    reward: { progress: rewardProgress(visitsN, shop.rewardAfter), target: shop.rewardAfter, text: shop.rewardText },
    last_visit_days: st?.last ? daysBetween(new Date(st.last), now) : null,
    latest_message: msg ? { text: msg.text, english_gloss: msg.gloss, at: msg.at?.toISOString() ?? null } : null,
    whatsapp_url: buildWaUrl(waPhone, `Hi ${shop.name}! I found you on Phir Aana.`),
    directions_url: `https://www.google.com/maps/dir/?api=1&destination=${shop.lat},${shop.lon}`,
    can_stop_messages: await hasActiveConsent(db, customerId, shop.id),
    data_mode: shop.isSample ? ('sample_mixed' as const) : ('live' as const),
  }
}
