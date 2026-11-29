import { getDb } from '@/src/server/db/client'
import { ApiError, handle, json } from '@/src/server/http'
import { stopByToken, undoStopByToken } from '@/src/server/services/consent'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: Promise<{ token: string }> }

// POST /api/stop/{stop_token} — the stop link appended to every message (no header needed).
export const POST = handle(async (_req: Request, ctx: Ctx) => {
  const { token } = await ctx.params
  const res = await stopByToken(getDb(), token)
  if (!res) throw new ApiError(404, 'stop_token_not_found', 'This stop link is not valid.')
  return json({ ok: true, shop_name: res.shopName })
})

// DELETE /api/stop/{stop_token} — "Undo" on the stop page (UI_SPEC C5).
export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  const { token } = await ctx.params
  const res = await undoStopByToken(getDb(), token)
  if (!res) throw new ApiError(404, 'stop_token_not_found', 'This stop link is not valid.')
  return json({ ok: true, shop_name: res.shopName })
})
