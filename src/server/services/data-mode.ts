import 'server-only'
import { and, eq, inArray } from 'drizzle-orm'
import type { Db } from '../db/client'
import { customers, lanes, shops, visits } from '../db/schema'

// CLAUDE.md rule 1: never report "live" while sample rows are in the response.
export type DataMode = 'live' | 'sample_mixed'

async function exists(q: Promise<unknown[]>): Promise<boolean> {
  return (await q).length > 0
}

/** Whole database: any seeded row at all. Used by /api/health. */
export async function globalDataMode(db: Db): Promise<DataMode> {
  const any =
    (await exists(db.select({ id: lanes.id }).from(lanes).where(eq(lanes.isSample, true)).limit(1))) ||
    (await exists(db.select({ id: shops.id }).from(shops).where(eq(shops.isSample, true)).limit(1))) ||
    (await exists(db.select({ id: customers.id }).from(customers).where(eq(customers.isSample, true)).limit(1))) ||
    (await exists(db.select({ id: visits.id }).from(visits).where(eq(visits.isSample, true)).limit(1)))
  return any ? 'sample_mixed' : 'live'
}

/** One shop's merchant screens: the shop itself or any of its visits is sample. */
export async function shopDataMode(db: Db, shop: { id: number; isSample: boolean }): Promise<DataMode> {
  if (shop.isSample) return 'sample_mixed'
  const sampleVisit = await exists(
    db.select({ id: visits.id }).from(visits).where(and(eq(visits.shopId, shop.id), eq(visits.isSample, true))).limit(1)
  )
  return sampleVisit ? 'sample_mixed' : 'live'
}

/** A set of shops shown together (passport): any of them sample. */
export async function shopsDataMode(db: Db, shopIds: number[]): Promise<DataMode> {
  if (shopIds.length === 0) return 'live'
  const sample = await exists(
    db.select({ id: shops.id }).from(shops).where(and(inArray(shops.id, shopIds), eq(shops.isSample, true))).limit(1)
  )
  return sample ? 'sample_mixed' : 'live'
}
