import { getDb } from '@/src/server/db/client'
import { requireCustomer } from '@/src/server/auth'
import { handle, json } from '@/src/server/http'
import { passport } from '@/src/server/services/customer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/passport — the customer's own lane (header X-Customer-Token).
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const customer = await requireCustomer(db, req)
  return json(await passport(db, customer.id))
})
