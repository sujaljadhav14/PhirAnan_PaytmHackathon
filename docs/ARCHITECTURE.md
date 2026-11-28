# Architecture

## 1. Shape

```
Browser (customer or merchant phone, or a laptop)
        |  HTTPS  https://<project>.vercel.app
        v
Vercel: ONE Next.js app
   app/            UI routes (pages)
   app/api/**      route handlers (Node runtime) = the API in section 6
   src/server/     db · services · agent   (server-only code)
        |  Postgres via Supabase transaction pooler (port 6543, prepare:false)
        v
Supabase Postgres  (tables in section 4; RLS on, no policies)

External: Open-Meteo (weather) · CARTO/OSM tiles (map) · LLM provider (optional) · wa.me (links only)
```
## 2. Repo layout

```
CLAUDE.md  README.md  .env.example  .gitignore  package.json  next.config.ts  drizzle.config.ts  tsconfig.json
config.yaml          (convert to src/config.ts in Phase 0, then delete)
docs/  prompts/  design/stitch/
drizzle/             generated migrations (commit them)
app/
  layout.tsx  page.tsx                       landing
  j/[code]/page.tsx  lane/page.tsx  shop/[code]/page.tsx  x/[token]/page.tsx
  merchant/new/  merchant/page.tsx  merchant/plan/  merchant/customers/  merchant/scoreboard/
  merchant/neighbours/  merchant/qr/  merchant/enter/
  dev/page.tsx
  api/health/route.ts  api/shops/[code]/route.ts  api/join/route.ts  api/passport/...  api/consent/...  api/stop/[token]/...
  api/merchant/...  api/dev/...  (api/pay/... for V2)
src/
  config.ts
  server/
    db/{client.ts,schema.ts}
    services/{upi-parser,stamping,consent,passport,scoreboard,weather,wa,geo,tokens}.ts
    agent/{tools,guardrails,runner,llm,templates}.ts
    seed.ts
  lib/{api.ts,qr.ts,wa.ts}   mock/ (Phase 1 only)
  components/   i18n/
tests/               smoke tests (vitest)
```
## 3. Stack and why

| Layer | Choice | Reason |
|---|---|---|
| App | Next.js (App Router) + TypeScript + Tailwind | one project for UI and API; clean `/j/<code>` links; Vercel deploys it with no configuration |
| Hosting | Vercel (Hobby, free) | git push deploys; stable HTTPS URL, so the phone camera works and QR codes never break; functions up to 300 s on Hobby [sourced 2026-11-28] |
| Database | Supabase Postgres (Free) | hosted SQL, no server to run; Free: 500 MB, 5 GB egress, paused after 1 week idle [sourced 2026-11-28] |
| ORM | Drizzle + postgres.js | typed SQL, schema in TypeScript, `drizzle-kit push` |
| Validation | zod | one schema for the handler and the client |
| Map | MapLibre GL JS, CARTO Positron | free, no key, tilt support |
| QR | `jsqr` + `getUserMedia` (plus upload and manual fallbacks) to read; `qrcode` to draw | works on iOS Safari where `BarcodeDetector` does not |
| LLM | `openai` package (Groq, OpenAI, Gemini compatible endpoints) and `@anthropic-ai/sdk` | provider from env, one adapter file |
| Tests | vitest | smoke only |

Pin exact versions at install time (`npm view <pkg> version`) and record them in `README.md`.

**Why SQL and not MongoDB.** The data is relational. The rules we rely on are database constraints (one stamp per customer, shop and day; one consent per customer and shop; one stamp per payment transaction ID in V2). The agent's questions are joins and group-bys (visits by hour, days since last visit). We store no card or bank data; money stays with Paytm. Supabase Free is fine for a demo of a few hundred scans; it is not load-tested.

**Connections (the one fiddly part).** Serverless functions open many short connections, so the app uses Supabase's *transaction pooler* on port 6543 and must turn prepared statements off (`prepare: false` in postgres.js) [sourced: Supabase docs]. Schema pushes and seeding run from the laptop through the *session pooler* on port 5432, which also works on IPv4-only networks [sourced]. Do not use the direct connection string: it is IPv6-only unless the IPv4 add-on is bought [sourced]. Keep the client small on serverless (low `max`).

**No Supabase client in the browser.** We use Supabase only as a Postgres host. No `supabase-js`, no anon key shipped, no Supabase Auth: identity is the token scheme in section 5.
## 4. Data model

All ids are integers; timestamps UTC; `is_sample` boolean on every seeded row.

**lanes**: `id`, `name`, `center_lat`, `center_lon`, `created_at`.

**shops**: `id`, `code` (unique, 6 chars from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`), `name`, `category`, `upi_id`, `upi_name` (raw `pn`), `lat`, `lon`, `lane_id` → lanes, `lane_opt_in` (bool), `reward_text`, `reward_after` (int), `whatsapp_phone` (E.164 digits, e.g. `91XXXXXXXXXX`), `merchant_token_hash`, `created_at`, `is_sample`.

**customers**: `id`, `token_hash` (unique), `phone` (unique, E.164 digits, unverified: no OTP), `name` (nullable), `language` (`en|hi|mr`), `created_at`, `is_sample`.

**consents**: `id`, `customer_id`, `shop_id`, `granted_at`, `revoked_at` (nullable), `stop_token` (unique, random). Unique (`customer_id`, `shop_id`). Active = `revoked_at IS NULL`.

**visits**: `id`, `shop_id`, `customer_id`, `visited_at`, `local_date` (Asia/Kolkata date), `source` (`scan | paytm_verified`), `amount_paise` (nullable), `txn_id` (nullable, unique when not null), `geo_ok` (nullable bool), `from_shop_id` (nullable → shops: set only when the join link carried `?from=<code>` and this is the customer's first visit to this shop), `is_sample`. Unique (`shop_id`, `customer_id`, `local_date`).

**specials**: `id`, `shop_id`, `local_date`, `text` (max 140), `created_at`. Latest per shop and date wins.

**agent_runs**: `id`, `shop_id`, `mode`, `provider`, `model`, `started_at`, `finished_at`, `fallback_used` (bool), `error` (nullable), `trace_json`.

**nudges**: `id`, `agent_run_id`, `shop_id`, `customer_id`, `kind` (`winback | slow_hour | neighbour | special`), `neighbour_shop_id` (nullable), `send_window`, `reason`, `message_text`, `message_lang`, `english_gloss`, `status` (`proposed | opened | dismissed`), `created_at`, `decided_at`. "opened" means the merchant tapped the WhatsApp button; we cannot know whether they pressed send.

**quests**: `id`, `lane_id`, `week_start` (date), `title`, `target_count`, `reason_text`, `bonus_text`. Progress is computed from visits (distinct shops on the lane in the week).

**rewards**: `id`, `shop_id`, `customer_id`, `earned_at`, `given_at` (nullable). A reward is earned when visit count at the shop reaches `reward_after` (and again each multiple).

**weather_cache**: `lane_id`, `fetched_at`, `payload` (jsonb). Serverless instances do not share memory, so the 30-minute weather cache lives here.

Indexes: visits (`shop_id`, `visited_at`), visits (`customer_id`, `visited_at`), nudges (`shop_id`, `created_at`), nudges (`customer_id`, `created_at`). Postgres types: `timestamptz`, `date`, `boolean`, `jsonb` for traces; a unique index on `txn_id` allows many NULLs, which is what we want. Enable Row Level Security on every table and add no policies, so Supabase's auto-generated REST API cannot read data with the public key (the app itself connects with the database role).

## 5. Identity and auth (demo-grade, say so)

- **Customer:** first join collects phone, language and optional consent and returns a random `customer_token`, stored in `localStorage` and sent as `X-Customer-Token`. Later scans are one tap. If the token is lost the customer enters the phone again (no OTP, so the phone is unverified: we say this in the privacy note).
- **Merchant:** onboarding returns a random `merchant_token`, stored in `localStorage` and sent as `X-Merchant-Token`. Only a hash is stored. "Open on my laptop" gives a link `…/merchant/enter#<token>`; the fragment is never sent to a server, and the page moves the token into `localStorage` and clears the fragment. No passwords.
- Tokens are never logged. Phone numbers are masked in every API response to merchants (`98•••• ••210`) except where building the `wa.me` link server-side.

## 6. API contract (JSON; `/api` prefix; errors `{ "error": "code", "message": "…" }`)

Public:
- `GET /api/health` → `{ "status":"ok", "env":"dev", "data_mode":"live|sample_mixed", "agent_mode":"rules|single|loop", "llm_provider":"none|…" }`
- `GET /api/shops/{code}` → `{ "code","name","category","reward_text","reward_after","lane":{ "id","name" } }` (404 `shop_not_found`)

Customer (header `X-Customer-Token` unless stated):
- `POST /api/join` body `{ "shop_code","customer_token"?, "phone"?, "name"?, "language","consent","lat"?,"lon"?, "from"? }`
  → `{ "customer_token","stamp":{ "id","stamped_at","source","already_today","geo_ok" },"shop":{…},"stamp_count_at_shop","reward":{ "progress","target","text" },"lane":{ "id","name","collected","total" },"consent":{ "whatsapp_offers":true } }`. Idempotent per day. Errors: `shop_not_found`, `invalid_phone` (Indian mobile `^[6-9]\d{9}$` after stripping `+91`/`0`). Phone required when no valid token. Consent false still gives the stamp and no messages.
- `GET /api/passport` → `{ "lane":{ "id","name","center":{ "lat","lon" } },"shops":[{ "collected":true,"code","name","lat","lon","visits","last_visit" } , { "collected":false,"lat","lon" }],"collected","total","quest":{ "title","progress","target","reason","bonus_text" },"weather":{ "summary","max_precip_probability","window","source":"open-meteo","fetched_at" } | null }` — uncollected shops expose coordinates only, never the name or code.
- `GET /api/passport/shops/{code}` → `{ "shop":{…},"visits","last_visit_days","latest_message":{ "text","english_gloss","at" }|null,"whatsapp_url","directions_url","can_stop_messages" }`
- `POST /api/consent/revoke` body `{ "shop_code" }` → `{ "ok":true }`
- `POST /api/stop/{stop_token}` (no header; link appended to every message) → `{ "ok":true,"shop_name" }`

Merchant (header `X-Merchant-Token`):
- `POST /api/merchant/onboard` (no header) body `{ "upi_uri"?,"upi_id"?,"upi_name"?,"name","category","lat","lon","reward_text","reward_after","whatsapp_phone","lane_name"?,"lane_opt_in" }` → `{ "shop":{…},"merchant_token","join_url" }`. The server parses `upi_uri` with `src/server/services/upi-parser.ts`: accept only `upi://pay`, read only `pa` and `pn`, URL-decode, ignore everything else.
- `GET /api/merchant/me` → shop.
- `GET /api/merchant/dashboard` → `{ "shop","today":{ "stamps","new_customers","repeat_customers" },"week":{ "stamps","unique_customers","repeat_customers" },"special":{ "date","text" }|null,"latest_run":{ "id","mode","fallback_used","trace":[…],"proposals":[…] }|null,"data_mode" }`
- `GET /api/merchant/feed?since=<iso>` → `{ "items":[{ "visit_id","customer_label","at","source","visit_number","from_shop":"name"|null,"is_sample" }],"server_time" }`. The UI polls every 3 seconds.
- `POST /api/merchant/special` body `{ "text" }` → `{ "date","text" }`
- `GET /api/merchant/customers` → `[{ "customer_ref","customer_label","visits","last_visit_days","consent_active","reward_due" }]`. `customer_ref` is an opaque per-shop id (not the phone and not the internal id) used by the merchant UI to refer to a customer.
- `POST /api/merchant/agent/run` body `{ "mode"?:"loop|single|rules" }` → `{ "run":{ "id","mode","provider","model","fallback_used","duration_ms","trace":[{ "step","type":"tool|llm|guardrail|fallback","name","summary" }] },"proposals":[{ "id","customer_label","kind","send_window","reason","message_text","message_lang","english_gloss","neighbour":{ "name","distance_m" }|null,"status":"proposed" }] }`
- `GET /api/merchant/agent/runs/latest` → same shape.
- `POST /api/merchant/nudges/{id}/open` → `{ "whatsapp_url","status":"opened" }` (the UI calls this then opens the URL)
- `POST /api/merchant/nudges/{id}/dismiss` → `{ "status":"dismissed" }`
- `POST /api/merchant/rewards/given` body `{ "customer_ref" }` → `{ "ok":true }` (Tier B)
- `GET /api/merchant/scoreboard` → `{ "stamps_week","unique_customers","repeat_customers","messages_opened","returned_within_7d","new_via_neighbour","show_ratio":bool,"notes":{ "returned":"Visited within 7 days after a message was opened. Not proof the message caused the visit.","sample":"…" },"data_mode" }`
- `GET /api/merchant/neighbours` → `[{ "code","name","category","distance_m","complementary" }]` (Tier B for the invite flow)
- `POST /api/merchant/neighbours/invite` body `{ "code" }` → `{ "whatsapp_url" }` (Tier B)

Additions made while building Phase 2 (2026-11-28), all backwards-compatible:
- `DELETE /api/stop/{stop_token}` → `{ "ok":true,"shop_name" }`: the "Undo" on the stop page (C5).
- `data_mode` is also returned by `GET /api/passport` and `GET /api/passport/shops/{code}`, so customer screens can show the sample ribbon (rule 1). `GET /api/shops/{code}` and the join response's `shop` carry `is_sample`.
- `POST /api/join` also returns `customer: { name, language }` (for "Welcome back, {name}"), and accepts the token in the body or the `X-Customer-Token` header. Extra error: `phone_required`.
- `GET /api/passport/shops/{code}` also returns `shop.lat`/`shop.lon` (the UI computes "120 m away" from the phone's location) and `last_visit_days: null` when never visited. Sample shops always get a numberless `whatsapp_url`.
- `lanes` also has `is_sample`. `POST /api/dev/reset` takes `{ "scope": "sample" | "all" }` (default `sample`).
- Without `DATABASE_URL`, `/api/health` returns 503 `{ status: "degraded", db: "not_configured" }` and data routes return 503 `db_not_configured`.

Dev (require header `x-dev-token: <DEV_TOKEN>`; always off if `DEV_TOKEN` is unset): `GET /api/dev/status`, `POST /api/dev/seed`, `POST /api/dev/reset`, `POST /api/dev/clock` (optional: set "now" for the demo).

V2 (only when test keys exist): `POST /api/pay/create` `{ "shop_code","amount_inr","customer_token" }` → order params; `POST /api/pay/callback` (verify Paytm checksum, then call the Transaction Status API; create the visit with `source=paytm_verified`, `txn_id`, `amount_paise`); `GET /api/pay/status/{order_id}`.

## 7. Key flows

**Onboarding.** `/merchant/new` → camera scan of the merchant's own Paytm QR (fallbacks: upload photo, type UPI ID and name) → form (name editable, category, location via browser geolocation with a manual pin fallback, WhatsApp number, reward line and count, lane opt-in) → `POST /merchant/onboard` → shop created, nearest lane within `lane.join_radius_m` or a new lane → join QR page.

**Join and stamp.** Customer scans the join QR → `/j/<code>` (optionally `?from=<code>`) → `POST /join` → stamp (one per customer, shop, day; second scan returns `already_today: true`) → stamped screen → lane passport. The merchant dashboard feed shows the new stamp within about 3 seconds.

**Agent run.** Merchant taps "Make today's plan" → `POST /merchant/agent/run` → tools gather data (shop only) → proposals pass guardrails → UI shows the trace and cards. "Send on WhatsApp" → `POST /nudges/{id}/open` → open `wa.me` link → status `opened`. The scoreboard later counts a visit within 7 days after `decided_at`.

**Passport.** `GET /passport` returns the customer's lane, filled pins for visited shops and anonymous "?" pins for others, the weekly quest and the weather chip.

## 8. Weather

`services/weather.ts` calls Open-Meteo for the lane centre (`hourly=precipitation_probability,precipitation&timezone=Asia/Kolkata&forecast_days=1`), takes the next 12 hours, finds the wettest contiguous window and its max precipitation probability, and caches the result for `weather.cache_minutes` in the `weather_cache` table. On any error it returns `null` (the UI hides the chip; the agent is told "no weather data" and may not mention rain).
## 9. Privacy and logging

No request bodies, tokens, phone numbers or UPI IDs in logs. Merchants see masked phones. A customer can stop messages from one shop at any time (`/stop/<token>` link in every message and a button on the shop card). No data is shared between shops, except: the customer's own passport; the `from_shop` label on a new visit (the neighbour whose link they followed); and the neighbour's reward text, which that neighbour published for the lane.

## 10. Running, HTTPS and deploying

- **Dev on the laptop:** `npm run dev` at http://localhost:3000 (`localhost` counts as a secure context, so the laptop camera works). Dev uses the same Supabase project as production unless you create a second one (the Free plan allows two active projects): use `is_sample` for fake rows and `/api/dev/reset` (with `DEV_TOKEN`) to wipe.
- **Phones:** use the deployed Vercel URL (HTTPS). Every push to `main` redeploys; other branches get preview URLs. Steps and environment variables: `docs/DEPLOY.md`. Set `PUBLIC_BASE_URL` to that URL; join QR codes are drawn from it.
- **Serverless rules:** no shared in-memory state; `export const maxDuration = 60` on the agent route; small database client; function region next to the Supabase region.
- **Backup:** phone hotspot instead of venue Wi-Fi; the last agent plan cached per shop in `agent_runs`; a pre-recorded demo video. The app needs the internet (Vercel and Supabase are hosted); there is no offline mode.
- **Later:** a custom domain on Vercel; Supabase Pro if the project must not pause or the data grows (verify prices then).
