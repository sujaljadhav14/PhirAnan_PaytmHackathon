import { getDb } from '@/src/server/db/client'
import { requireCustomer } from '@/src/server/auth'
import { handle, json } from '@/src/server/http'
import { passportShopCard } from '@/src/server/services/customer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/passport/shops/{code} — the shop card from the customer's side.
export const GET = handle(async (req: Request, ctx: { params: Promise<{ code: string }> }) => {
  const { code } = await ctx.params
  const db = getDb()
  const customer = await requireCustomer(db, req)
  return json(await passportShopCard(db, customer.id, code))
})
