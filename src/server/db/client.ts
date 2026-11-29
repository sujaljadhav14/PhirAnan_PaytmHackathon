import 'server-only'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import { schema } from './schema'
import { env } from '../env'

// Any Drizzle Postgres database with our schema: postgres.js in the app,
// in-memory PGlite in the smoke tests.
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

export class DbNotConfiguredError extends Error {
  constructor() {
    super('DATABASE_URL is not set')
  }
}

const globalForDb = globalThis as unknown as { __phirAanaDb?: Db }

/**
 * The app connects through Supabase's TRANSACTION pooler (port 6543), so prepared
 * statements must be off (prepare: false). Serverless: keep the pool small.
 */
export function getDb(): Db {
  if (globalForDb.__phirAanaDb) return globalForDb.__phirAanaDb
  const url = env.DATABASE_URL
  if (!url) throw new DbNotConfiguredError()
  // max_lifetime: recycle connections so a long-running process never keeps a stale pooler connection
  // max 10: enough that concurrent requests in one process do not force postgres.js to
  // pipeline queries on a shared connection (which can stall behind the transaction pooler).
  const client = postgres(url, { prepare: false, max: 10, idle_timeout: 20, connect_timeout: 10, max_lifetime: 60 * 5 })
  const db = drizzle(client, { schema }) as unknown as Db
  globalForDb.__phirAanaDb = db
  return db
}

/** Tests only: use another database (PGlite). */
export function setDbForTests(db: Db | undefined): void {
  globalForDb.__phirAanaDb = db
}
