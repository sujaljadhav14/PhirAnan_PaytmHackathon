import { loginBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { handle, json, readBody } from '@/src/server/http'
import { loginShop } from '@/src/server/services/merchant-login'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/login (no header) — WhatsApp number → a new merchant token (demo: no OTP).
export const POST = handle(async (req: Request) => {
  const body = await readBody(req, loginBody)
  return json(await loginShop(getDb(), body))
})
