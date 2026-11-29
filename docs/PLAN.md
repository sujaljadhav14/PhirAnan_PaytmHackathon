# Plan

Hours are my rough estimates for one coder (Claude Code) plus the user testing on a phone; they will move. Tick boxes as you go and update "Current status" in `CLAUDE.md`. If time is short, **cut from the bottom**: the order of value is 1 join/stamp/feed → 2 agent in rules mode with trace → 3 passport map → 4 LLM modes → 5 scoreboard/neighbours → 6 polish.

## Checkpoints (stop and report to the user)

- **Checkpoint 1:** every screen exists on mock data, mobile and desktop, user approves the look.
- **Checkpoint 2:** on the deployed Vercel URL, a real shop is created by scanning a Paytm QR; a second phone joins and stamps; the dashboard feed shows it live.
- **Checkpoint 3:** the agent makes a plan with trace in rules mode, then single, then loop (if a key exists), and WhatsApp opens with the message.
- **Checkpoint 4:** full demo rehearsal from `docs/DEMO_SCRIPT.md`, backup video recorded by the user.

## Phase 0 — Scaffold and first deploy (about 0.75 h; needs the user for `docs/DEPLOY.md` steps 1–3, about 20–30 min, in parallel)
- [x] `git init` if needed; ONE Next.js app (App Router, TypeScript, Tailwind) at the repo root, folders per `docs/ARCHITECTURE.md` §2
- [x] Convert `config.yaml` to `src/config.ts` (same keys), delete the YAML
- [x] Drizzle + postgres.js client (`prepare: false`), `drizzle.config.ts`, scripts `db:push`, `db:seed`, `test`
- [x] `/api/health` returning `status`, `db` (a real `select 1`), `data_mode` (checked on Supabase from the laptop: `db: ok`)
- [x] Tokens from `docs/UI_SPEC.md`, DM Sans, router with all routes as placeholders
- [x] README with PowerShell commands and pinned versions
- [ ] **First deploy check** (once the user has done DEPLOY.md): `/api/health` on the Vercel URL shows `db: ok`; open it on a phone
- [ ] Fallback if Vercel or Supabase sign-up is blocked: keep building Phase 1 and run locally; tell the user; any hosted Postgres works by changing the two connection strings

## Phase 1 — UI on mock data (about 3 h)
- [x] Shared components (`docs/UI_SPEC.md` §7), `Ribbon` "SAMPLE UI FIXTURE — not real data"
- [x] Customer: C1–C5 incl. states; lane map with MapLibre (tilt, pins, attribution) on mock shops
- [x] Merchant: M1 scanner UI (camera loop with jsQR already decoding a real QR image is a bonus), M2–M9, trace timeline and proposal cards on a mock run
- [ ] Mobile 390 and desktop 1366 checked; screenshots for the user
- [ ] **Checkpoint 1** — stop

## Phase 2 — Backend core (about 1.5 h)
- [x] Drizzle schema (`src/server/db/schema.ts`), `db:push`, RLS enabled on every table with no policies (applied with `npm run db:migrate`; 11 tables, RLS on, 0 policies)
- [x] `upi-parser` with the two fixtures from `docs/RESEARCH.md`
- [x] Route handlers: onboarding, join/stamp (one per day), feed, dashboard, passport (without weather), stop links
- [x] Phone normalisation (`^[6-9]\d{9}$`), masked labels, token hashing (SHA-256), `DEV_TOKEN` on dev routes
- [x] Smoke tests (vitest): one stamp per day; consent per shop; parser
- [x] `src/server/seed.ts` and `/api/dev/seed`, `/api/dev/reset`; `data_mode` honest
- [ ] Fallback if stuck: one fixed lane (skip lane auto-assignment) and skip the geo check

## Phase 3 — Wire the UI to the API and deploy (about 1 h)
- [x] `src/lib/api.ts`; replace mocks screen by screen; keep mocks only behind the fixture ribbon (only `/merchant/plan` is still mock, until Phase 5)
- [ ] Camera QR scan end to end; upload and manual fallbacks (manual entry → real shop checked in the browser; camera and upload need a phone over HTTPS)
- [ ] Push to GitHub, Vercel deploys; test on the user's phone; **Checkpoint 2**

## Phase 4 — Passport, weather, quests (about 1.5 h)
- [x] `services/weather.ts` (Open-Meteo, 30-minute cache in the `weather_cache` table, null on error)
- [x] Passport endpoint with anonymous "?" pins; weekly quest; quest reason built from weather and category
- [x] Shop card endpoint with latest message and WhatsApp/directions links
- [x] Fallback: no weather chip, quest text without rain

## Phase 5 — Growth agent (about 3 h)
- [x] Tools, guardrails, templates, trace builder; **rules mode first** and the Plan screen working with it
- [x] Provider adapter (`llm.ts`) with timeout; **single mode**; then **loop mode** with `submit_plan`; `maxDuration` set on the agent route (tested with a fake LLM; no real key yet)
- [x] Fallback chain and honest `fallback_used` banner; cached last plan per shop (in `agent_runs`)
- [ ] Smoke tests per `docs/AGENT.md` §10 (done, 35 pass); live with Groq gpt-oss-120b (done, single and loop); try a second model and have a native speaker read the Hindi/Marathi output (open)
- [x] **Checkpoint 3** (rules, single and loop all run; single is the demo default)
- [x] Fallback if tool calling is unreliable: ship single mode as the AI step, label it an AI step in a workflow, keep the trace (chosen for the demo)

## Phase 6 — Scoreboard and neighbours (about 1 h)
- [x] Scoreboard with honest labels and the minimum-messages rule
- [ ] `neighbour_shops` tool and "neighbour" proposals (done); Tier B: invite flow (not built), "reward given" (done)
- [x] `from=` attribution for "new via neighbour"

## Phase 7 — Demo hardening (about 1.5 h)
- [x] Seed one sample lane (8 shops, about 30 sample visits) flagged `is_sample`; ribbon visible
- [x] Projector view (M9/W2), poster print, "Open on my laptop" link
- [ ] Production env vars checked on Vercel (`PUBLIC_BASE_URL`, `DEV_TOKEN`, LLM keys); Supabase project not paused; hotspot test; cached plan; user records backup video
- [ ] Rehearse `docs/DEMO_SCRIPT.md`; **Checkpoint 4**

## V2 — Paytm-verified stamp (only if the teammate gets test keys; about 2 h)
- [ ] `app/api/pay/*`: create order, checkout redirect, callback with checksum verification, Transaction Status call, `create_visit(source="paytm_verified", txn_id, amount)`
- [ ] UI: "Pay and collect stamp" on C1 in addition to the plain stamp; stamps show a "Verified payment" pill
- [ ] Never claim verified for scan-only stamps

## Out of plan (do not build)
See the Cut list in `CLAUDE.md`.
