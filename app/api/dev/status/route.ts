import { count } from 'drizzle-orm'
import { getDb } from '@/src/server/db/client'
import { customers, lanes, shops, visits } from '@/src/server/db/schema'
import { requireDevToken } from '@/src/server/dev-guard'
import { env } from '@/src/server/env'
import { handle, json } from '@/src/server/http'
import { globalDataMode } from '@/src/server/services/data-mode'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/dev/status — row counts and data_mode (dev token required).
export const GET = handle(async (req: Request) => {
  requireDevToken(req)
  const db = getDb()
  const n = async (t: typeof lanes | typeof shops | typeof customers | typeof visits) =>
    Number((await db.select({ n: count() }).from(t))[0]?.n ?? 0)
  return json({
    env: env.ENV,
    data_mode: await globalDataMode(db),
    counts: { lanes: await n(lanes), shops: await n(shops), customers: await n(customers), visits: await n(visits) },
  })
})
