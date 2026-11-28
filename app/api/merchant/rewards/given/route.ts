import { rewardGivenBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { handle, json, readBody } from '@/src/server/http'
import { markRewardGiven } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/rewards/given (Tier B) — "Mark given" on the customer list.
export const POST = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const { customer_ref } = await readBody(req, rewardGivenBody)
  return json(await markRewardGiven(db, shop, customer_ref))
})
