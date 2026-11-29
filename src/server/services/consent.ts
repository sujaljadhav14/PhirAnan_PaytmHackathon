import 'server-only'
import { and, eq, isNotNull, isNull } from 'drizzle-orm'
import type { Db } from '../db/client'
import { consents, shops } from '../db/schema'
import { randomToken } from './tokens'

// Consent is per customer AND shop, unticked by default, revocable from every
// message (stop link) and from the shop card. Enforced in code, not by the prompt.

export async function grantConsent(db: Db, customerId: number, shopId: number, at: Date = new Date()) {
  await db
    .insert(consents)
    .values({ customerId, shopId, grantedAt: at, stopToken: randomToken(18) })
    .onConflictDoUpdate({
      target: [consents.customerId, consents.shopId],
      set: { revokedAt: null, grantedAt: at },
      // only re-grant revoked rows; an active consent keeps its original date
      setWhere: isNotNull(consents.revokedAt),
    })
}

export async function hasActiveConsent(db: Db, customerId: number, shopId: number): Promise<boolean> {
  const [row] = await db
    .select({ id: consents.id })
    .from(consents)
    .where(and(eq(consents.customerId, customerId), eq(consents.shopId, shopId), isNull(consents.revokedAt)))
    .limit(1)
  return Boolean(row)
}

export async function revokeConsent(db: Db, customerId: number, shopId: number): Promise<void> {
  await db
    .update(consents)
    .set({ revokedAt: new Date() })
    .where(and(eq(consents.customerId, customerId), eq(consents.shopId, shopId), isNull(consents.revokedAt)))
}

/** Stop link (/x/<token>): revoke and return the shop name, or null if the token is unknown. */
export async function stopByToken(db: Db, stopToken: string): Promise<{ shopName: string } | null> {
  const [row] = await db
    .select({ id: consents.id, shopName: shops.name, revokedAt: consents.revokedAt })
    .from(consents)
    .innerJoin(shops, eq(shops.id, consents.shopId))
    .where(eq(consents.stopToken, stopToken))
    .limit(1)
  if (!row) return null
  if (!row.revokedAt) await db.update(consents).set({ revokedAt: new Date() }).where(eq(consents.id, row.id))
  return { shopName: row.shopName }
}

/** Undo a stop (C5 "Undo"): re-activate the same consent. */
export async function undoStopByToken(db: Db, stopToken: string): Promise<{ shopName: string } | null> {
  const [row] = await db
    .select({ id: consents.id, shopName: shops.name })
    .from(consents)
    .innerJoin(shops, eq(shops.id, consents.shopId))
    .where(eq(consents.stopToken, stopToken))
    .limit(1)
  if (!row) return null
  await db.update(consents).set({ revokedAt: null, grantedAt: new Date() }).where(eq(consents.id, row.id))
  return { shopName: row.shopName }
}
