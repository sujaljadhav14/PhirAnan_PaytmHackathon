import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { ApiError, handle, json } from '@/src/server/http'
import { dismissNudge } from '@/src/server/services/nudges'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/merchant/nudges/{id}/dismiss
export const POST = handle(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params
  const n = Number(id)
  if (!Number.isInteger(n) || n <= 0) throw new ApiError(400, 'invalid_id', 'Invalid message id.')
  const db = getDb()
  const shop = await requireMerchant(db, req)
  return json(await dismissNudge(db, shop, n))
})
