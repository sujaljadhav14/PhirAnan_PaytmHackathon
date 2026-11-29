import 'server-only'
import { and, eq } from 'drizzle-orm'
import { buildWaUrl } from '@/src/lib/wa'
import type { Db } from '../db/client'
import { customers, nudges, shops } from '../db/schema'
import { ApiError } from '../http'

type ShopRow = typeof shops.$inferSelect

async function ownNudge(db: Db, shop: ShopRow, id: number) {
  const [n] = await db.select().from(nudges).where(and(eq(nudges.id, id), eq(nudges.shopId, shop.id))).limit(1)
  if (!n) throw new ApiError(404, 'nudge_not_found', 'This message is not in your plan.')
  return n
}

/**
 * The merchant tapped "Send on WhatsApp". The app sends nothing: it returns a wa.me
 * link with the message ready and marks the proposal "opened" (we cannot know whether
 * the merchant pressed send). Sample customers or shops get a link with no number.
 */
export async function openNudge(db: Db, shop: ShopRow, id: number) {
  const n = await ownNudge(db, shop, id)
  if (n.status !== 'proposed' && n.status !== 'opened') throw new ApiError(409, 'nudge_closed', 'This message was skipped or replaced by a newer plan.')
  const [c] = await db.select().from(customers).where(eq(customers.id, n.customerId)).limit(1)
  const phone = !c || c.isSample || shop.isSample ? null : c.phone
  if (n.status === 'proposed') await db.update(nudges).set({ status: 'opened', decidedAt: new Date() }).where(eq(nudges.id, n.id))
  return { whatsapp_url: buildWaUrl(phone, n.messageText), status: 'opened' as const }
}

export async function dismissNudge(db: Db, shop: ShopRow, id: number) {
  const n = await ownNudge(db, shop, id)
  if (n.status === 'proposed') await db.update(nudges).set({ status: 'dismissed', decidedAt: new Date() }).where(eq(nudges.id, n.id))
  return { status: 'dismissed' as const }
}
