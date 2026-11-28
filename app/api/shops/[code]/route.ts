import { getDb } from '@/src/server/db/client'
import { ApiError, handle, json } from '@/src/server/http'
import { publicShop, shopByCode } from '@/src/server/services/customer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/shops/{code} — public shop info for the join page.
export const GET = handle(async (_req: Request, ctx: { params: Promise<{ code: string }> }) => {
  const { code } = await ctx.params
  const db = getDb()
  const shop = await shopByCode(db, code)
  if (!shop) throw new ApiError(404, 'shop_not_found', 'This shop QR is not valid. Ask the shop for a new one.')
  return json(await publicShop(db, shop))
})
