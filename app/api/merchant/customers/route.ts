import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { handle, json } from '@/src/server/http'
import { customerList } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/customers — masked labels; customer_ref is opaque and per shop.
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  return json(await customerList(db, shop))
})
