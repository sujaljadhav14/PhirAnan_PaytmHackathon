# CLAUDE.md — Phir Aana

Claude Code: read this file first, then `docs/CONTEXT.md`, `docs/ARCHITECTURE.md`, `docs/AGENT.md`, `docs/UI_SPEC.md`, `docs/PLAN.md`, `docs/DEMO_SCRIPT.md`. Sources and measured facts are in `docs/RESEARCH.md`. Do not ask the user to re-explain anything that is written there.

## Project

**Phir Aana** ("come again") is a hackathon prototype for the **Paytm Build for India AI Hackathon, Track 1 "Merchant Growth AI"** (the AI business partner for every Paytm merchant). On-site event: **29 Nov 2026, Paytm Marol, Andheri East, Mumbai**. Team "Bet-ters". **You are the only coder.** The user relays, tests on a phone, and decides. A working, honest, good-looking V1 beats breadth.

- **One-line product:** after a customer pays a small shop by UPI, they join with one scan and collect a stamp; they get a "lane passport" map of nearby shops; the shop gets a daily AI-prepared plan of who to message and why, sent with one tap on WhatsApp.
- **Users:** (1) the shop owner (chai stall, bakery, salon, tailor, cafe); (2) their customers, who have just paid by UPI.
- **Decision supported:** which customer to bring back today, with which message, and which neighbouring shop to send people to.
- **Core loop:** Join (scan, stamp) → Remember (visits, consent) → Decide (agent proposes, merchant approves) → Act (WhatsApp tap) → Measure (honest scoreboard).
- **Stamp is claimed, not verified** in V1 (two-scan). V2 (Paytm gateway test keys, later, by a teammate) makes it `paytm_verified`. Everything downstream stays the same because there is a single stamp event: `create_visit(shop, customer, source)`.

## Hard rules (never break these)

1. **No fabricated data, metrics or results.** Every number in the app, docs, deck or demo comes from code run on the database or from a cited source. Seeded demo rows are flagged `is_sample = 1` and the UI shows a visible ribbon "SAMPLE DATA — not real customers" whenever any are included. `/api/health` reports `data_mode: "live"` or `"sample_mixed"` and must never say `live` while sample rows are in the response.
2. **Mock data in the UI only in `src/lib/mock/`**, and then the app shows the ribbon "SAMPLE UI FIXTURE — not real data".
3. **No API keys or personal data in the repo.** Keys live in `.env` (git-ignored) and in Vercel's environment-variable settings; `.env.example` has no values. The whole app must run with no key and no LLM (`AGENT_MODE=rules`).
4. **No phone numbers, UPI IDs or names in logs, screenshots, docs or commits.** Use dummies (`98XXXXXX10`, `shop@upi`). The user's real UPI ID contains their phone number: treat it as personal data.
5. **Wording.** Say "stamp" and "claimed" for the scan source; say "verified" only for `source = paytm_verified`. Never say a message "caused" a return: say "came back within 7 days of a message". Never claim uplift, ROI or compliance. The memory of past outcomes is in-context only: say "no model training".
6. **Consent and caps are enforced in code, not by the prompt.** Only customers with active consent for that shop can be proposed; max 3 proposals per shop per day; max 1 message per customer per 7 days. The LLM can only pick customer IDs that a tool returned in the same run.
7. **Human in the loop.** Nothing is sent by the app. The merchant taps a button that opens `https://wa.me/<number>?text=<message>`. Say so plainly: a tap is a platform limit used as a safety feature.
8. **No cross-shop data leaks.** A shop never sees what a customer did at another shop. Only the customer's own passport shows several shops. Shops are messaged only by shops they consented to.
9. **Respect data terms.** Keep the CARTO/OpenStreetMap map attribution visible; attribute Open-Meteo; cache weather for 30 minutes (fair use). Do not use Paytm, WhatsApp or UPI logos or imply endorsement; put "Concept prototype, not affiliated with Paytm" in the footer of the landing page and pitch pages.
10. **Scope guard.** Build Tier A first. Do not start Tier B/C until Tier A works end to end on a phone. Never add anything from the Cut list.
11. **UI first.** Phase 1 builds the full UI on mock data and stops for the user's approval (Checkpoint 1). Do not build the backend before that unless the user says so.

## Scope tiers

- **Tier A (must ship):** merchant onboarding by scanning their Paytm QR (camera, upload and manual fallbacks); shop join QR; customer join and stamp (one per day, consent per shop); live feed on the merchant dashboard; lane passport map with quest sheet; growth agent daily plan with visible trace and one-tap WhatsApp approval (three modes: loop, single, rules); "Today at my shop"; honest scoreboard; sample-data seed with ribbon; mobile and desktop layouts.
- **Tier B (if A works end to end):** neighbour invite flow between merchants; "reward given" marking; printable QR poster; Hindi and Marathi UI strings; cached demo-day plan; customer list page.
- **Tier C (optional):** V2 Paytm-verified stamp via Payment Gateway test keys; festival calendar; real deployment (hosted Postgres).
- **Cut (never build):** in-app ordering, catalog or cart; AR or 3D shop models; OTP; payment verification in V1; languages beyond English, Hindi, Marathi; chat assistant; pricing advice; inventory; voice; LLM-written reports; WhatsApp Business API; model training; any "AI predicts sales" claim.

## Stack (revised 2026-11-28 for easy deployment; details in `docs/ARCHITECTURE.md` and `docs/DEPLOY.md`)

One Next.js app at the repo root, deployed on Vercel, with Supabase Postgres as the database. No separate backend server and no tunnel.

- **App:** Next.js (App Router) + TypeScript + Tailwind, mobile-first. The API is route handlers in `app/api/**/route.ts` (Node runtime). Validation with zod.
- **Database:** **SQL, Supabase Postgres** (not MongoDB). Drizzle ORM with `postgres` (postgres.js). The running app connects through Supabase's **transaction pooler (port 6543) with `prepare: false`**; `db:push` and `db:seed` use the **session pooler (port 5432)**. Never use the "Direct connection" string (IPv6-only). No `supabase-js`, no anon key in the browser; Row Level Security enabled on every table with no policies.
- **Map and QR:** MapLibre GL (CARTO Positron, tilted); `jsqr` + `getUserMedia` to read QR codes; `qrcode` to draw them.
- **Agent:** TypeScript in `src/server/agent/`; provider from env (`LLM_PROVIDER`, `LLM_MODEL`, `LLM_API_KEY`, `LLM_BASE_URL`) through the `openai` package (OpenAI-compatible endpoints) or `@anthropic-ai/sdk`; modes `loop | single | rules` with automatic fallback loop → single → rules.
- **Weather:** Open-Meteo, cached in the database (serverless instances do not share memory). **Messaging:** `wa.me` links only.
- **Hosting:** push to GitHub → Vercel builds and deploys on a stable HTTPS URL (phone cameras need HTTPS). Local dev: `npm run dev` against the same Supabase project.

## Commands (user is on Windows; use PowerShell-safe commands)

```powershell
npm install
Copy-Item .env.example .env        # fill in DATABASE_URL, DATABASE_URL_SESSION, DEV_TOKEN
npm run dev                        # http://localhost:3000
npm run db:migrate                 # create/update tables from drizzle/*.sql (non-interactive, uses DATABASE_URL_SESSION)
npm run db:generate                # after a schema change: write the next drizzle/*.sql migration
npm run db:push                    # drizzle-kit push (interactive prompts; prefer db:migrate)
npm run db:seed                    # sample lane, flagged is_sample
npm run build                      # production build check
npm test                           # tiny smoke tests only (vitest)
```

Deploy = push to GitHub; Vercel deploys. One-time setup steps: `docs/DEPLOY.md`.

## Conventions

- Read all tunables (caps, radii, windows, complementary categories, thresholds) from `src/config.ts`. In Phase 0 convert `config.yaml` into it (same keys, typed) and delete the YAML so there is one source of truth. No magic numbers in code.
- TypeScript strict. Request and response shapes are zod schemas used by the route handlers and mirrored by the typed client `src/lib/api.ts` (contract in `docs/ARCHITECTURE.md` §6). The browser never decides eligibility, caps or consent: it only calls the API.
- Server-only code (database, agent, secrets) lives in `src/server/` and is never imported by client components (use the `server-only` package).
- Timestamps are `timestamptz` (UTC). `local_date` (Asia/Kolkata) is stored on visits for the one-per-day rule.
- Serverless rules: no state that must be shared in memory (use the database); set `maxDuration` on the agent route; keep the database client small.
- UI: mobile-first at 390 px for customer screens; merchant screens work at 390 px and 1366 px. Tap targets at least 48 px. Colours, fonts and copy rules are in `docs/UI_SPEC.md`. Visual reference: Stitch exports in `design/stitch/` (PNG + HTML/CSS + tokens) when present.
- Tests: only smoke tests (config loads; one stamp per day; consent filter; caps; QR parser; rules-mode plan). Do not spend more time on tests unless the user asks.
- Seed data lives only in `src/server/seed.ts` and is flagged `is_sample`. Dev routes (`/api/dev/*`) and the `/dev` page require `DEV_TOKEN`.

## Working style

- Follow `docs/PLAN.md` and tick its boxes as phases finish. Commit after each phase with a clear message (run `git init` if there is no repo; never commit `.env`, `node_modules`, `.next`).
- Run the code and show real output before saying something works. Never write "verified" about something not executed.
- At each Checkpoint in `docs/PLAN.md`, stop and report to the user in plain words: what runs, what does not, what is mocked.
- If a step fails twice or takes more than about 20 minutes, take the fallback listed in `docs/PLAN.md` and tell the user.
- Do not silently change a decision in "Decisions log" below; propose the change with the reason.

## Decisions log

- 2026-11-28 — Name "Phir Aana" (working name; trademark not checked).
- 2026-11-28 — Build the **two-scan** version first. A teammate applies for Paytm gateway test keys in parallel; if they work, the **one-scan** version (payment confirmed by Paytm creates the stamp) becomes V2 and the headline.
- 2026-11-28 — In-app ordering, catalog and cart are cut; replaced by a prefilled "Message the shop on WhatsApp" button.
- 2026-11-28 — SQL, not MongoDB.
- 2026-11-28 (evening) — **Stack changed for easy deployment:** one Next.js app on Vercel + Supabase Postgres (Drizzle). This replaces the earlier plan of Vite + FastAPI + SQLite + tunnel. Reasons: one project, git-push deploy, a stable HTTPS URL (camera works, QR codes never break), no second server, no tunnel. The earlier objection to Next.js was static export; on Vercel it runs as a server.
- 2026-11-28 — LLM provider is decided later and read from env; start on `AGENT_MODE=rules` so the app never depends on a key.
- 2026-11-29 — **Landing page:** the user chose the teammate's long landing (7 sections) over the small spec landing in `docs/UI_SPEC.md` §4. Restyled to the Stitch tokens; wording fixed (no "verified", no growth claims); every picture is tagged "Sample illustration — not real data" and its made-up shops live in `src/lib/mock/landing.ts`.
- 2026-11-29 — **LLM adapter uses plain `fetch`** against the OpenAI-compatible and Anthropic REST APIs instead of the `openai` / `@anthropic-ai/sdk` packages named in Stack: their current major versions (openai 7, anthropic 1) were new to us, and two REST shapes are small and stable. Same env variables.
- 2026-11-29 — Proposals have one more status, `superseded`: a new plan replaces today's unsent proposals, so the 3-a-day cap counts only proposed and opened messages.
- 2026-11-29 — Added route `/merchant/settings` ("My shop") so a merchant can rename the shop after onboarding (a QR's `pn` is often the account holder's personal name). Not in UI_SPEC §4.
- 2026-11-29 — **LLM: Groq `openai/gpt-oss-120b`, single mode for the demo.** Loop stays available (and falls back) but is not the default because of the free tier's 8K tokens/minute limit. The LLM's own wording is used only for English and Hindi (`config.agent.llmLanguages`); Marathi customers get the reviewed template, because the model wrote Hindi for them.
- 2026-11-28 — Decoded sample of a real Paytm personal-type UPI QR: `upi://pay?pa=<id>&pn=<name>` (no `mc=` field). Shop name must be editable after the scan.

## Current status (keep this section current)

- Phase 0 (scaffold + first deploy): Next.js app scaffolded at repo root, `config.yaml` converted to `src/config.ts` and deleted, Tailwind tokens and DM Sans configured; Drizzle, `/api/health` and the Vercel deploy are still to do.
- Phase 1 (UI on mock data + Checkpoint 1): built by a teammate (Antigravity), audited and fixed by Claude Code on 2026-11-28: `/lane` rebuilt with the Stitch `LaneMap`/`QuestSheet`, small spec landing, Stitch shop card and onboarding restored, off-plan payment simulation/collectibles/"verified" copy removed, numberless `wa.me` links in mock mode, nav icon and hydration fixes, ribbons on every mock screen, QR parser fixed with smoke tests (9 passing), Next.js 15.5.29. Waiting for the user's Checkpoint 1 approval. Known open item: `maplibre-gl` 4.7.1 has an advisory fixed only in v6 (major upgrade, not done).
- Phase 2 (backend core): done on branch `backend` (2026-11-28). Drizzle schema + migration (RLS on all 11 tables, 0 policies), services, 18 API routes, seed and dev routes, honest `data_mode`; 25 smoke tests pass on PGlite. Run against Supabase: `db:migrate` applied, sample lane seeded (8 shops, 15 customers, 30 visits, all `is_sample`), `/api/health` returns `db: ok, data_mode: sample_mixed`, every route checked live. The UI still uses mock data (wiring is Phase 3). Sample dashboard links are in `seed-links.local.txt` (git-ignored).
- Phase 3 (wire UI to API): done on branch `backend` (2026-11-29) except the phone checks. All screens except `/merchant/plan` use the real API (typed client `src/lib/api.ts`); "SAMPLE DATA — not real customers" ribbon from `data_mode`; onboarding creates real shops (location picker, real join QR, laptop link); live feed polls every 3 s. Checked in the browser on localhost against Supabase: join, already-stamped, passport, shop card, onboarding by manual entry, live feed, customers, scoreboard, projector. Not checked: camera scan and photo upload on a phone, Vercel deploy (Checkpoint 2).
- Phase 4 (weather): Open-Meteo rain window with a 30-minute cache in `weather_cache`; passport rain chip and quest sentence only when rain is likely; Open-Meteo credited. Quests table not used yet (default weekly quest from config).
- Phase 5 (growth agent): built on branch `backend`. **Tested live with Groq `openai/gpt-oss-120b` on 2026-11-29** (key in `.env` only). Single mode works: about 1.5–3 s, valid JSON every run after adding `reasoning_effort: low` and JSON mode. Loop mode works (AI picks its own tools, about 6 s) but is fragile on Groq's free tier: 8,000 tokens/minute limit (HTTP 429, now waited out once if Groq asks for 20 s or less) and occasional 'tool call validation failed'; both fall back automatically. **Demo default: `AGENT_MODE=single`.** Live runs exposed and we fixed: false reward promises ('one more visit for free chai'), Hindi text labelled English, Hindi text for Marathi customers (Marathi now always uses the template), invented product news (prompt tightened; code cannot catch every invented fact, so read the plan before sending). 35 smoke tests pass. Hindi/Marathi templates still unreviewed.
- Small Tier A gaps (2026-11-29): `/dev` page (health, row counts, seed, remove sample, delete-all with typed confirmation, agent mode picker per browser); location check on join (only if permission already given, never prompts or blocks); `/merchant/settings` "My shop" to edit name, category, reward, WhatsApp number, lane opt-in (location not editable); unused mock files removed. Production build measured from the laptop against Supabase Singapore: pages under 0.1 s, simple API calls about 0.2 s, dashboard about 1 s, rules plan about 2 s.
- Phases 6–7: neighbour scoring and reward-given are built; still open: Vercel deploy and phone test (Checkpoint 2), AI key (Checkpoint 3), demo rehearsal (Checkpoint 4).
- Supabase project: created (region `ap-southeast-1`, Singapore), `.env` filled on the laptop. GitHub repo: set up. Vercel project: not set up yet.
- Paytm gateway test keys: with a teammate, outcome unknown
- Event rules (pre-built code allowed? start time?): not confirmed

## Known unknowns (verify, do not assume)

- Whether a printed Paytm business/soundbox QR carries the same `pa` and `pn` fields as the personal-type QR we decoded.
- Whether the free LLM tier limits hold during the demo (see `docs/RESEARCH.md`); that is why rules mode and a cached plan exist.
- Camera access on the user's phone over the Vercel URL; test early (Phase 0 deploy check).
- Latency: the Supabase project is in Singapore (`ap-southeast-1`), so set the Vercel function region to Singapore (`sin1`), not the default Washington D.C. Measured from the laptop in dev mode: about 1–4 s per API call (several sequential queries each); not yet measured on Vercel.
- Supabase Free projects pause after 1 week of inactivity (resume in the dashboard); Free limits are 500 MB database and 5 GB egress. Sourced 2026-11-28, see `docs/DEPLOY.md`.
- Vercel Hobby is fine for a demo (functions up to 300 s with Fluid compute, sourced); its non-commercial-use terms were not read: check them if this becomes a product.
- Row Level Security with no policies is Supabase's recommended default for tables the browser must not read; confirm in the Supabase docs when creating tables.
- Hindi and Marathi template quality: have the user read them.
- What Paytm's own merchant app already offers for repeat customers (not checked).
