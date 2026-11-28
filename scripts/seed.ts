// npm run db:seed — seeds the sample lane into the database in DATABASE_URL_SESSION
// (falls back to DATABASE_URL). Run with --conditions=react-server so 'server-only' allows it.
import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { schema } from '../src/server/db/schema'
import { seedSample } from '../src/server/seed'
import type { Db } from '../src/server/db/client'

async function main() {
  const url = process.env.DATABASE_URL_SESSION || process.env.DATABASE_URL
  if (!url) {
    console.error('Set DATABASE_URL_SESSION (Supabase session pooler, port 5432) in .env first.')
    process.exit(1)
  }
  const client = postgres(url, { prepare: false, max: 1 })
  const db = drizzle(client, { schema }) as unknown as Db
  const result = await seedSample(db)
  // Print shop codes and dashboard links; tokens are sample-only and needed to open the demo dashboards.
  console.log(`Seeded ${result.lane.name}: ${result.customers} customers, ${result.visits} visits, ${result.consents} consents (SAMPLE).`)
  const base = (process.env.PUBLIC_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
  for (const s of result.shops) console.log(`  ${s.code}  ${s.name}  dashboard: ${base}/merchant/enter#${s.merchant_token}`)
  await client.end()
}

main().catch((err) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
