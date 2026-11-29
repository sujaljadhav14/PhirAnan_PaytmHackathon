import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

// db:push and db:generate run on the laptop through the SESSION pooler (port 5432).
// Never the "Direct connection" string (IPv6-only).
export default defineConfig({
  schema: './src/server/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL_SESSION ?? '' },
  strict: true,
  verbose: true,
})
