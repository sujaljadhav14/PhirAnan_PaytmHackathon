import { sql } from 'drizzle-orm'
import { getDb } from '@/src/server/db/client'
import { env } from '@/src/server/env'
import { handle, json } from '@/src/server/http'
import { globalDataMode } from '@/src/server/services/data-mode'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// GET /api/health — status, a real `select 1`, and an honest data_mode.
export const GET = handle(async () => {
  const base = { env: env.ENV, agent_mode: env.AGENT_MODE, llm_provider: env.LLM_PROVIDER }
  if (!env.DATABASE_URL) {
    return json({ status: 'degraded', db: 'not_configured', data_mode: null, ...base }, 503)
  }
  try {
    const db = getDb()
    await db.execute(sql`select 1`)
    return json({ status: 'ok', db: 'ok', data_mode: await globalDataMode(db), ...base })
  } catch (err) {
    console.error('[health] db error:', err instanceof Error ? err.name : 'unknown')
    return json({ status: 'degraded', db: 'error', data_mode: null, ...base }, 503)
  }
})
