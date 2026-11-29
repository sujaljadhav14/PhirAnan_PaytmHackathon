import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { ApiError, handle, json } from '@/src/server/http'
import { feed } from '@/src/server/services/merchant'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/feed?since=<iso> — the dashboard polls this every 3 seconds.
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const sinceRaw = new URL(req.url).searchParams.get('since')
  const since = sinceRaw ? new Date(sinceRaw) : null
  if (since && Number.isNaN(since.getTime())) throw new ApiError(400, 'invalid_since', 'since must be an ISO date-time.')
  return json(await feed(db, shop, since))
})
