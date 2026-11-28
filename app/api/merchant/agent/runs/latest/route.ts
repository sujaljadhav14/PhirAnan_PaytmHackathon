import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { handle, json } from '@/src/server/http'
import { latestRun } from '@/src/server/agent/runner'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/merchant/agent/runs/latest — the last plan (cached for the demo), or { run: null }.
export const GET = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  return json((await latestRun(db, shop)) ?? { run: null, proposals: [] })
})
