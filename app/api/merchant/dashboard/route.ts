import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { env } from '@/src/server/env'
import { handle, json } from '@/src/server/http'
import { dashboard } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/dashboard
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const base = env.PUBLIC_BASE_URL ?? new URL(req.url).origin
  const d = await dashboard(db, shop)
  return json({ ...d, shop: { ...d.shop, join_url: `${base}/j/${shop.code}` } })
})
