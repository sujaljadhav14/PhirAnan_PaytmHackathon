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

## Run on your laptop (PowerShell, after Phase 0 exists)

```powershell
npm install
Copy-Item .env.example .env       # fill in the Supabase strings and DEV_TOKEN
npm run db:push                   # create tables
npm run db:seed                   # sample lane, flagged as sample data
npm run dev                       # http://localhost:3000
```

Phones need the deployed HTTPS URL for the camera: see `docs/DEPLOY.md`.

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
- vitest: `2.1.8` (devDependency; backend/DB packages added in Phase 2)

## Attribution

Map: CARTO, OpenStreetMap contributors. Weather: Open-Meteo.
