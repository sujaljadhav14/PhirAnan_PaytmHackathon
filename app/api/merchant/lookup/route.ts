import { lookupBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { handle, json, readBody } from '@/src/server/http'
import { lookupShop } from '@/src/server/services/merchant-login'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/lookup (no header) — after a scan: does this QR already have a shop?
export const POST = handle(async (req: Request) => {
  const body = await readBody(req, lookupBody)
  return json(await lookupShop(getDb(), body))
})
