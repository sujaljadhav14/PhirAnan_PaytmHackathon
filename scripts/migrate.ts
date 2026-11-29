// npm run db:migrate — applies the SQL migrations in drizzle/ (the same files the smoke
// tests run on PGlite) to the database in DATABASE_URL_SESSION (session pooler, port 5432).
// Non-interactive, and Drizzle records applied migrations so it is safe to run again.
import 'dotenv/config'
import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'

async function main() {
  const url = process.env.DATABASE_URL_SESSION
  if (!url) {
    console.error('Set DATABASE_URL_SESSION (Supabase session pooler, port 5432) in .env first.')
    process.exit(1)
  }
  const client = postgres(url, { prepare: false, max: 1, onnotice: () => {} })
  await migrate(drizzle(client), { migrationsFolder: 'drizzle' })
  const tables = await client<{ tablename: string; rowsecurity: boolean }[]>`
    select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename`
  console.log(`Migrated. ${tables.length} tables in public:`)
  for (const t of tables) console.log(`  ${t.tablename.padEnd(14)} RLS ${t.rowsecurity ? 'on' : 'OFF'}`)
  const policies = await client<{ n: number }[]>`select count(*)::int as n from pg_policies where schemaname = 'public'`
  console.log(`Policies in public: ${policies[0].n} (expected 0: the public API can read nothing)`)
  await client.end()
}

main().catch((err) => {
  console.error('Migration failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
