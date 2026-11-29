import { devResetBody } from '@/src/lib/contract'
import { getDb } from '@/src/server/db/client'
import { requireDevToken } from '@/src/server/dev-guard'
import { ApiError, handle, json } from '@/src/server/http'
import { resetData } from '@/src/server/seed'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// POST /api/dev/reset body { scope: "sample" | "all" } — default removes sample rows only.
export const POST = handle(async (req: Request) => {
  requireDevToken(req)
  const text = await req.text()
  let raw: unknown = {}
  try {
    raw = text ? JSON.parse(text) : {}
  } catch {
    throw new ApiError(400, 'invalid_json', 'The request body must be JSON.')
  }
  const { scope } = devResetBody.parse(raw)
  return json(await resetData(getDb(), scope))
})
