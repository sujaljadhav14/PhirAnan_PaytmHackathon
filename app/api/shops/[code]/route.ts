import { getDb } from '@/src/server/db/client'
import { ApiError, handle, json } from '@/src/server/http'
import { publicShop, shopByCode } from '@/src/server/services/customer'
import { findCustomerByToken } from '@/src/server/auth'
import { hasActiveConsent } from '@/src/server/services/consent'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/shops/{code} — public shop info for the join page.
export const GET = handle(async (req: Request, ctx: { params: Promise<{ code: string }> }) => {
  const { code } = await ctx.params
  const db = getDb()
  const shop = await shopByCode(db, code)
  if (!shop) throw new ApiError(404, 'shop_not_found', 'This shop QR is not valid. Ask the shop for a new one.')
  // A returning customer (token header) also learns whether they already get offers from
  // THIS shop, so the join page can offer the per-shop consent box when they do not.
  const customer = await findCustomerByToken(db, req.headers.get('x-customer-token'))
  const consent = customer ? await hasActiveConsent(db, customer.id, shop.id) : null
  return json({ ...(await publicShop(db, shop)), customer_consent: consent })
})
