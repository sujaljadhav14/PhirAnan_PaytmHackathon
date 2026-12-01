# Phir Aana

**"Come again": an AI growth partner that helps small UPI shops bring their regulars back.**

Built for the **Paytm Build for India AI Hackathon, Track 1: Merchant Growth AI**, by team Bet-ters.

**Live demo:** https://phira-aana.vercel.app

> Concept prototype, not affiliated with Paytm. The demo lane uses sample data, and the app shows a "SAMPLE DATA — not real customers" ribbon whenever sample rows are on screen.

![Landing page](docs/screenshots/d0_landing.png)

## The problem

A chai stall, bakery, salon or tailor takes hundreds of UPI payments a week but knows almost nothing about who comes back. The payment app records the money, not the relationship. The owner has no simple way to remember a regular, notice that someone has stopped coming, or send a friendly nudge at the right time.

## What Phir Aana does

1. **Join with one scan.** After paying by UPI, the customer scans the shop's Phir Aana QR, types a phone number, and collects a **stamp** (one per shop per day). No app to install. Offers on WhatsApp need an explicit tick box for that shop only.
2. **Lane passport.** Each customer gets a map of the shops on their street. Visited shops show their name, the rest stay a "?", and a weekly quest nudges them to try a neighbour.
3. **Live dashboard.** The shop owner sees each stamp arrive within seconds, with new and repeat customers for the day.
4. **Daily AI plan.** A growth agent checks consenting customers, who hasn't come back lately, the shop's quiet hours, the weather and complementary neighbour shops. It then proposes **at most three** WhatsApp messages, each with a reason, and shows every step it took.
5. **One tap to send.** The owner taps "Send on WhatsApp", WhatsApp opens with the message ready, and the owner presses send. **Nothing is ever sent by the app.**
6. **Honest scoreboard.** It counts customers who came back within 7 days of a message, and never claims the message caused the visit.

| Customer joins | Stamp collected | Lane passport |
| :---: | :---: | :---: |
| ![Join](docs/screenshots/c1_join.png) | ![Stamp](docs/screenshots/c2_stamped.png) | ![Lane map](docs/screenshots/c3_lane.png) |

| Today at my shop | Today's AI plan | Scoreboard |
| :---: | :---: | :---: |
| ![Today](docs/screenshots/m1_today.png) | ![Plan](docs/screenshots/m2_plan.png) | ![Scoreboard](docs/screenshots/m3_scoreboard.png) |

Merchant dashboard on a laptop:

![Desktop dashboard](docs/screenshots/d1_dashboard.png)

## Try it (live site)

**As a customer:** open a shop's join link (or scan its QR from the shop's **Show my QR** screen), enter a 10-digit number, tick the offers box and tap **Get my stamp**. Then tap **See my lane on the map**.

**As a shop owner:**
- **New shop:** **I'm a shop owner → Create my shop**. Scan your UPI QR (or upload a photo, or type the UPI ID), check the name, set the location, WhatsApp number and reward.
- **Existing shop:** **I already have a shop**, then enter the WhatsApp number saved on the shop. Scanning a QR that already has a shop also opens a "Welcome back" sign-in.
- Then open **Plan → Make today's plan**.

Sign-in is demo-grade: there's no password or OTP. Anyone who knows a shop's WhatsApp number can open it, so use test numbers.

## Safety and honesty, enforced in code

- **Consent per shop.** Only customers who ticked the box for *that* shop can be proposed, and a stop link in every message withdraws consent.
- **Caps.** At most 3 proposals per shop per day and 1 message per customer per 7 days, checked by the server, not by the prompt.
- **The AI can only pick customers the tools returned in the same run.** Its draft is checked for unsupported numbers, prices, links, phone numbers and false reward promises; a failing draft is replaced by a reviewed template. Code can't catch every invented fact, so the owner reads each message before sending.
- **No cross-shop leaks.** A shop never sees what a customer did at another shop.
- **Stamps are "claimed"** by the scan in this version, not verified by payment. A Paytm-verified stamp is planned for V2.
- **No fabricated numbers.** Every figure in the app comes from the database. Sample rows are flagged `is_sample`, and `/api/health` reports `data_mode: live` or `sample_mixed`.
- **No model training.** Past outcomes are only given to the model as context.

## How the growth agent works

`src/server/agent/` runs in one of three modes, with automatic fallback **loop → single → rules**, so the app works without any AI key:

| Mode | What it does |
| --- | --- |
| `loop` | The LLM calls tools itself (candidates, quiet hours, weather, neighbours, specials, recent nudges), then submits a plan. |
| `single` | Code gathers the same facts; one LLM call writes the plan as JSON. **Demo default.** |
| `rules` | No LLM: rules and reviewed templates (English, Hindi, Marathi). |

The demo uses Groq `openai/gpt-oss-120b` through an OpenAI-compatible API. A single plan takes about 2–4 s. Details: [`docs/AGENT.md`](docs/AGENT.md).

## Tech stack

- **App:** Next.js 15 (App Router), TypeScript, Tailwind CSS. The API is route handlers in `app/api/**`, validated with zod.
- **Database:** Supabase Postgres via Drizzle ORM and postgres.js. Row Level Security is on for every table, with no policies, so the browser never talks to the database.
- **Maps and QR:** MapLibre GL with CARTO tiles, `jsqr` to read QR codes, `qrcode` to draw them.
- **Weather:** Open-Meteo, cached for 30 minutes in the database.
- **Messaging:** `wa.me` links only, opened by the merchant's tap.
- **Hosting:** Vercel, with the database on Supabase (Singapore).

Architecture and API contract: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Run it locally

Full Windows guide with troubleshooting: [`RUN.md`](RUN.md).

```powershell
npm install
Copy-Item .env.example .env     # fill in DATABASE_URL, DATABASE_URL_SESSION, DEV_TOKEN
npm run db:migrate              # create tables from drizzle/*.sql
npm run db:seed                 # sample lane, flagged as sample data
npm run dev                     # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run build` | Production build check |
| `npm test` | Smoke tests (vitest). Backend tests run on an in-memory Postgres (PGlite), so no Supabase is needed. |
| `npm run db:generate` | Write the next migration after a schema change |

### Environment variables (`.env`, never committed)

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase **transaction pooler** (port 6543), used by the app |
| `DATABASE_URL_SESSION` | Supabase **session pooler** (port 5432), used by migrate and seed |
| `DEV_TOKEN` | Protects `/dev` and `/api/dev/*` (seed, reset, status) |
| `ENV`, `PUBLIC_BASE_URL`, `TIMEZONE` | Environment name, public URL for links, `Asia/Kolkata` |
| `AGENT_MODE` | `loop`, `single` or `rules` (works with no key in `rules`) |
| `LLM_PROVIDER`, `LLM_MODEL`, `LLM_API_KEY`, `LLM_BASE_URL` | Any OpenAI-compatible provider, or Anthropic |

Deploying to Vercel and Supabase: [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Project layout

```
app/                 pages (customer, merchant, landing, /dev) and API route handlers
src/server/db/       Drizzle schema and client
src/server/services/ stamping, consent, passport, merchant views, sign-in, weather
src/server/agent/    growth agent: tools, LLM adapter, guardrails, rules mode
src/components/      UI components
src/lib/             typed API client and shared contract (zod)
drizzle/             SQL migrations
tests/               smoke tests
docs/                architecture, agent, deploy and research notes, screenshots
```

## Not built (on purpose)

In-app ordering, OTP, payment verification (planned for V2 with Paytm gateway test keys), the WhatsApp Business API, model training, and any "AI predicts sales" claim.

## Attribution

Map © CARTO and OpenStreetMap contributors. Weather by Open-Meteo. Paytm, WhatsApp and UPI are trademarks of their owners; this project isn't endorsed by them.
