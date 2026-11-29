# Phir Aana

Hackathon prototype for the Paytm Build for India AI Hackathon, Track 1 (Merchant Growth AI). After a customer pays a small shop by UPI, they join with one scan, collect a stamp and see a map of nearby shops; the shop gets a daily AI-prepared plan of who to message and why, sent with one tap on WhatsApp.

Concept prototype, not affiliated with Paytm. Sample data is always labelled.

## Where to start

- Design the UI in Stitch: `docs/STITCH_PROMPT.md`.
- Build the UI only (teammate, Antigravity): clone, open the folder, paste `prompts/ANTIGRAVITY_UI_PROMPT.md`.
- Build everything with Claude Code: open this folder, start a new chat, paste `prompts/KICKOFF_PROMPT.md`.
- Deploy (Supabase + Vercel, about 20–30 minutes once): `docs/DEPLOY.md`.
- Everything decided so far: `CLAUDE.md` and `docs/CONTEXT.md`.

## Stack

One Next.js (TypeScript) app on Vercel, Supabase Postgres as the database, Drizzle ORM. Details: `docs/ARCHITECTURE.md`.

## Run on your laptop (PowerShell)

Step-by-step guide with troubleshooting: **`RUN.md`**. If `npm` prints nothing on Windows, use `npm.cmd` (see `RUN.md` step 0).

```powershell
npm install
Copy-Item .env.example .env       # fill in the Supabase strings and DEV_TOKEN
npm run db:migrate                # create tables (applies drizzle/*.sql)
npm run db:seed                   # sample lane, flagged as sample data
npm run dev                       # http://localhost:3000
```

Phones need the deployed HTTPS URL for the camera: see `docs/DEPLOY.md`.

`npm run db:seed` prints each sample shop's dashboard link (`/merchant/enter#<token>`). The same seed is available as `POST /api/dev/seed` with the header `x-dev-token: <DEV_TOKEN>`; `POST /api/dev/reset` removes sample rows (body `{"scope":"all"}` wipes everything).

## Backend layout

- `src/server/db/schema.ts`: tables (RLS enabled, no policies); `drizzle/`: generated SQL migration (`npm run db:generate` after schema changes).
- `src/server/services/`: stamping (the single `createVisit` event), consent, passport, merchant views, data mode, phone, tokens.
- `app/api/**/route.ts`: the API contract in `docs/ARCHITECTURE.md` §6. Errors are `{ "error", "message" }`.
- `npm test`: smoke tests; the backend ones run on an in-memory Postgres (PGlite) with the same migration, so they need no Supabase.

## Versions

- Node: `v22.14.0`
- Next.js: `15.5.29` (upgraded from 15.1.0 for security fixes; eslint-config-next `15.5.29`)
- React / React DOM: `19.0.0`
- TypeScript: `5.7.2`
- Tailwind CSS: `3.4.17`
- MapLibre GL: `4.7.1`
- jsQR: `1.4.0`
- qrcode: `1.5.4`
- lucide-react: `0.468.0`
- vitest: `2.1.8`
- drizzle-orm: `0.45.4`, drizzle-kit: `0.31.11`, postgres (postgres.js): `4.1.1`
- zod: `4.6.7`, server-only: `0.0.1`
- Dev only: @electric-sql/pglite `0.6.1` (in-memory Postgres for the smoke tests), tsx `4.23.15`, dotenv `18.0.10`

## Attribution

Map: CARTO, OpenStreetMap contributors. Weather: Open-Meteo.
