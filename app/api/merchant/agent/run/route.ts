import { z } from 'zod'
import { getDb } from '@/src/server/db/client'
import { requireMerchant } from '@/src/server/auth'
import { env } from '@/src/server/env'
import { handle, json } from '@/src/server/http'
import { runAgent } from '@/src/server/agent/runner'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60 // LLM loop with timeouts and the fallback chain

const body = z.object({ mode: z.enum(['loop', 'single', 'rules']).optional() })

// POST /api/merchant/agent/run body { mode? } — the growth agent's daily plan.
export const POST = handle(async (req: Request) => {
  const db = getDb()
  const shop = await requireMerchant(db, req)
  const text = await req.text()
  let raw: unknown = {}
  try {
    raw = text ? JSON.parse(text) : {}
  } catch {
    raw = {}
  }
  const { mode } = body.parse(raw)
  const baseUrl = env.PUBLIC_BASE_URL ?? new URL(req.url).origin
  return json(await runAgent(db, shop, { mode, baseUrl }))
})
