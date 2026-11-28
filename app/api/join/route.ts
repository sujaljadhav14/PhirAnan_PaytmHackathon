import { joinBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { handle, json, readBody } from '@/src/server/http'
import { join } from '@/src/server/services/customer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/join — join and stamp (one per customer, shop and day). The customer
// token may come in the body or in the X-Customer-Token header.
export const POST = handle(async (req: Request) => {
  const body = await readBody(req, joinBody)
  const headerToken = req.headers.get('x-customer-token') ?? undefined
  return json(await join(getDb(), { ...body, customer_token: body.customer_token ?? headerToken }))
})
