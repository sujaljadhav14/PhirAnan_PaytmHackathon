import 'server-only'
import { and, count, eq } from 'drizzle-orm'
import type { Db } from '../db/client'
import { rewards, shops, visits } from '../db/schema'
import { localDate } from './time'

export type StampSource = 'scan' | 'paytm_verified'

export interface CreateVisitInput {
  shopId: number
  customerId: number
  source: StampSource
  at?: Date
  geoOk?: boolean | null
  fromShopId?: number | null
  amountPaise?: number | null
  txnId?: string | null
  isSample?: boolean
}

/**
 * THE single stamp event (CLAUDE.md): V1 calls it with source 'scan' (claimed),
 * V2 with 'paytm_verified'. One stamp per customer, shop and local day is enforced
 * by a unique index, so a second scan the same day returns the existing stamp.
 */
export async function createVisit(db: Db, input: CreateVisitInput) {
  const at = input.at ?? new Date()
  const day = localDate(at)
  const inserted = await db
    .insert(visits)
    .values({
      shopId: input.shopId,
      customerId: input.customerId,
      visitedAt: at,
      localDate: day,
      source: input.source,
      geoOk: input.geoOk ?? null,
      fromShopId: input.fromShopId ?? null,
      amountPaise: input.amountPaise ?? null,
      txnId: input.txnId ?? null,
      isSample: input.isSample ?? false,
    })
    .onConflictDoNothing({ target: [visits.shopId, visits.customerId, visits.localDate] })
    .returning()

  if (inserted[0]) {
    await recordRewardIfEarned(db, input.shopId, input.customerId, at)
    return { visit: inserted[0], alreadyToday: false }
  }
  const [existing] = await db
    .select()
    .from(visits)
    .where(and(eq(visits.shopId, input.shopId), eq(visits.customerId, input.customerId), eq(visits.localDate, day)))
    .limit(1)
  return { visit: existing, alreadyToday: true }
}

export async function visitCount(db: Db, shopId: number, customerId: number): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(visits)
    .where(and(eq(visits.shopId, shopId), eq(visits.customerId, customerId)))
  return Number(row?.n ?? 0)
}

/** A reward is earned each time the visit count at a shop reaches a multiple of reward_after. */
async function recordRewardIfEarned(db: Db, shopId: number, customerId: number, at: Date) {
  const [shop] = await db.select({ rewardAfter: shops.rewardAfter }).from(shops).where(eq(shops.id, shopId)).limit(1)
  if (!shop) return
  const n = await visitCount(db, shopId, customerId)
  if (n > 0 && n % shop.rewardAfter === 0) {
    await db.insert(rewards).values({ shopId, customerId, earnedAt: at })
  }
}

/** Progress towards the next reward: 1..reward_after (a full card shows reward_after of reward_after). */
export function rewardProgress(visitsAtShop: number, rewardAfter: number): number {
  if (visitsAtShop <= 0) return 0
  const r = visitsAtShop % rewardAfter
  return r === 0 ? rewardAfter : r
}
