import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { handle, json } from '@/src/server/http'
import { dashboard } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/dashboard
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  return json(await dashboard(db, shop))
})
