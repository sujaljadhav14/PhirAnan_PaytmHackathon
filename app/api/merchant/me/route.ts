import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { env } from '@/src/server/env'
import { handle, json, readBody } from '@/src/server/http'
import { updateShopBody } from '@/src/lib/contract'
import { merchantShop, updateShop } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/me
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const base = env.PUBLIC_BASE_URL ?? new URL(req.url).origin
  return json({ ...(await merchantShop(db, shop)), join_url: `${base}/j/${shop.code}` })
})

// PATCH /api/merchant/me — edit shop details (name, category, reward, WhatsApp, lane opt-in).
export const PATCH = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const body = await readBody(req, updateShopBody)
  const base = env.PUBLIC_BASE_URL ?? new URL(req.url).origin
  return json({ ...(await updateShop(db, shop, body)), join_url: `${base}/j/${shop.code}` })
})
