import { consentRevokeBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { requireCustomer } from '@/src/server/auth'
import { ApiError, handle, json, readBody } from '@/src/server/http'
import { revokeConsent } from '@/src/server/services/consent'
import { shopByCode } from '@/src/server/services/customer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/consent/revoke — "Stop messages from this shop" on the shop card.
export const POST = handle(async (req: Request) => {
  const db = getDb()
  const customer = await requireCustomer(db, req)
  const { shop_code } = await readBody(req, consentRevokeBody)
  const shop = await shopByCode(db, shop_code)
  if (!shop) throw new ApiError(404, 'shop_not_found', 'Shop not found.')
  await revokeConsent(db, customer.id, shop.id)
  return json({ ok: true })
})
