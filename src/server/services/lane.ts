import 'server-only'
import { and, countDistinct, desc, eq, gte, inArray, or } from 'drizzle-orm'
import { config } from '@/src/config'
import type { Db } from '../db/client'
import { lanes, shops, visits } from '../db/schema'
import { distanceM } from './geo'
import { weekStart } from './time'

/** Nearest lane whose centre is within lane.join_radius_m, else null. */
export async function findNearestLane(db: Db, at: { lat: number; lon: number }) {
  const all = await db.select().from(lanes)
  let best: (typeof all)[number] | null = null
  let bestD = Infinity
  for (const lane of all) {
    const d = distanceM(at, { lat: lane.centerLat, lon: lane.centerLon })
    if (d <= config.lane.joinRadiusM && d < bestD) {
      best = lane
      bestD = d
    }
  }
  return best
}

/** Shops on a lane that appear on passports: opted in, or already visited by this customer. */
export async function laneShopsForCustomer(db: Db, laneId: number, customerId: number) {
  const visited = db.select({ id: visits.shopId }).from(visits).where(eq(visits.customerId, customerId))
  return db
    .select()
    .from(shops)
    .where(and(eq(shops.laneId, laneId), or(eq(shops.laneOptIn, true), inArray(shops.id, visited))))
}

/** "3 of 8 shops collected" for one customer on one lane. */
export async function laneProgress(db: Db, laneId: number, customerId: number) {
  const laneShops = await laneShopsForCustomer(db, laneId, customerId)
  const [row] = await db
    .select({ n: countDistinct(visits.shopId) })
    .from(visits)
    .innerJoin(shops, eq(shops.id, visits.shopId))
    .where(and(eq(visits.customerId, customerId), eq(shops.laneId, laneId)))
  return { collected: Number(row?.n ?? 0), total: laneShops.length }
}

/** The customer's lane = the lane of their most recent stamp. */
export async function currentLaneForCustomer(db: Db, customerId: number) {
  const [row] = await db
    .select({ lane: lanes })
    .from(visits)
    .innerJoin(shops, eq(shops.id, visits.shopId))
    .innerJoin(lanes, eq(lanes.id, shops.laneId))
    .where(eq(visits.customerId, customerId))
    .orderBy(desc(visits.visitedAt))
    .limit(1)
  return row?.lane ?? null
}

/** Distinct lane shops visited this local week (Monday start): the weekly quest progress. */
export async function weeklyLaneShopsVisited(db: Db, laneId: number, customerId: number, now = new Date()) {
  const [row] = await db
    .select({ n: countDistinct(visits.shopId) })
    .from(visits)
    .innerJoin(shops, eq(shops.id, visits.shopId))
    .where(and(eq(visits.customerId, customerId), eq(shops.laneId, laneId), gte(visits.localDate, weekStart(now))))
  return Number(row?.n ?? 0)
}
