import { onboardBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { env } from '@/src/server/env'
import { handle, json, readBody } from '@/src/server/http'
import { onboard } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/onboard (no header) — creates the shop; the merchant token is returned once.
export const POST = handle(async (req: Request) => {
  const body = await readBody(req, onboardBody)
  const baseUrl = env.PUBLIC_BASE_URL ?? new URL(req.url).origin
  return json(await onboard(getDb(), body, baseUrl), 201)
})
