import { getDb } from '@/src/server/db/client'
import { requireDevToken } from '@/src/server/dev-guard'
import { handle, json } from '@/src/server/http'
import { seedSample } from '@/src/server/seed'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

// POST /api/dev/seed — replaces the sample lane (all rows is_sample). Dev token required.
export const POST = handle(async (req: Request) => {
  requireDevToken(req)
  return json(await seedSample(getDb()))
})
