# Claude Code session: prompts in order

The UI was built by a teammate with Antigravity and pulled into this folder. Open this folder in Claude Code, start ONE new chat, and paste the prompts below one at a time, in order. Wait for each report before pasting the next. Paste prompt 1 first: it only audits and changes nothing.

Before prompt 1, in PowerShell: `cd D:\Project\Hackthon\PhirAana`, then `git pull`. Node 20 or newer must be installed. In parallel, do the Supabase, GitHub and Vercel steps in `docs/DEPLOY.md` (needed before prompt 3).

| # | Prompt | What it does | Stops at |
|---|---|---|---|
| 1 | Audit and run | reads everything, runs build and lint, starts the app, reports what was built and what deviates from the plan; changes nothing | the report |
| 2 | Fix the UI | closes the deviations you choose, then reports every change | Checkpoint 1 |
| 3 | Backend and deploy | database, API, real stamp end to end, Vercel | Checkpoint 2 |
| 4 | Weather and agent | passport and weather, growth agent (rules, then single, then loop) | Checkpoint 3 |
| 5 | Polish and demo | scoreboard, neighbours, poster, languages, cached plan, rehearsal | done |

Time: the remaining phases in `docs/PLAN.md` add up to roughly 10 hours by its own rough estimates, which are not measured. If time is short, use the cut order at the end of `docs/PLAN.md`: join, stamp and feed first; then the agent in rules mode with its trace; then the passport map; then the LLM modes; then scoreboard and neighbours; then polish.

---

## Prompt 1: audit and run (changes nothing)

```
You are the only coder for Phir Aana (Paytm Build for India AI Hackathon, Track 1; the event is 29 Nov 2026, so time is short). My teammate built the UI with Antigravity from the Stitch designs and I have pulled it into this folder. Your job now is an audit only: tell me what exists, what differs from our plan, and how to run it. In this step do not change, delete or create any file (installing packages and build output are fine). Do not ask me to re-explain anything that is written in the docs.

Standing rule for this whole session: after every task, end with a CHANGES report in plain words: what changed and why, any deviation from the docs, what is real and what is mock, and how I can see it.

1. Read fully, in order: CLAUDE.md (the teammate edited its status section and its lines may now be indented by 4 spaces; check it is still well-formed Markdown), docs/CONTEXT.md, docs/UI_SPEC.md, docs/ARCHITECTURE.md, docs/AGENT.md, docs/PLAN.md, docs/DEPLOY.md, docs/DEMO_SCRIPT.md, docs/RESEARCH.md, prompts/ANTIGRAVITY_UI_PROMPT.md (the brief the teammate was given), and design/stitch/stitch_phir_aana_shop_loyalty_web_app/warm_paper_ink_street_loyalty/DESIGN.md.

2. What changed in git: run git log --oneline, then git diff --stat from the first commit (git rev-list --max-parents=0 HEAD) to HEAD. For CLAUDE.md, README.md and everything under docs/ and prompts/, run a diff that ignores whitespace and line endings (git diff -w --ignore-cr-at-eol). List every change the teammate made to our docs in plain words, and say whether any hard rule in CLAUDE.md was weakened or dropped.

3. Run it: npm install, npm run build, npm run lint. Report the exact result of each, with file paths for every error and warning. Do not fix anything yet. Then start npm run dev in the background so I can open http://localhost:3000, and tell me when it is up.

4. Compare the code with our plan and list, with file paths:
   a. Routes: each route in docs/UI_SPEC.md section 4 that exists or is missing, and any extra route.
   b. Screens: for each of the 11 Stitch screens (design/stitch/.../N._*/screen.png), which route shows it and whether it matches the look (warm paper, ink, amber, teal, DM Sans, 2 px borders, hard offset shadows; no blue, no glass blur, no gradients except the soft map fade). Judge from the code, and open the pages if you have a browser tool.
   c. Components: each one in docs/UI_SPEC.md section 7 that exists, is missing, or is unused (dead code).
   d. States from docs/UI_SPEC.md section 8 (loading, empty, error, offline, camera denied, already stamped, shop not found): which screens have them.
   e. Hard rules in CLAUDE.md, one by one, pass or fail with evidence. Especially: the word "verified" (allowed only for paytm_verified), fabricated numbers or claims outside the labelled mock, the SAMPLE UI FIXTURE ribbon, phone numbers or UPI IDs in code, the "not affiliated with Paytm" line, map attribution, and anything from the Cut list.
   Check these suspects first, because I think they are wrong: (i) /lane uses src/components/quest/* in the Alexandria theme (Inter and Noto Serif fonts, hard-coded blue #094CB2 gradients, backdrop blur) instead of the Stitch-style LaneMap and QuestSheet, which look unused; (ii) a "Pay with Paytm & Collect" payment simulation and "collectible" badges that are not in our plan, plus landing copy about "verified eligible Paytm transactions"; (iii) a long marketing landing page instead of the small one in the spec; (iv) hard-coded dummy phone numbers such as 919800000010 inside wa.me links on /merchant, /merchant/plan and /shop/[code]; (v) parseUpiQr decodes the payee name twice and has no tests; (vi) db:push and db:seed scripts in package.json for tools that are not installed yet; (vii) ESLint 9 with an old .eslintrc.json.

5. Give me, in this order, in plain words for a non-expert:
   - WHAT WAS DONE: routes, components, mock data, data layer.
   - WHAT MATCHES THE PLAN.
   - WHAT DEVIATES: a numbered list; each item with file path, why it matters, and a rating (blocks the demo / fix before demo / minor).
   - WHAT IS MISSING.
   - HOW TO RUN IT: exact PowerShell commands, and a click-through checklist: every URL to open (/, /j/SHARMA, /j/notfound, /shop/MEENA1, /shop/RAVI01, /x/test, /lane, /merchant, /merchant/new, /merchant/plan, /merchant/customers, /merchant/scoreboard, /merchant/qr) at 390 px wide and, for merchant pages, 1366 px, saying what I should see and what is known to be off.
   - A recommended fix list in order of importance, with a time estimate for each (say they are estimates).
   Then ask me which fixes to do, using AskUserQuestion, and stop. Do not start any fix or any backend work.

Rules that matter most (the full list is in CLAUDE.md): no fabricated data; mock data only in src/lib/mock/ and always with the ribbon; no keys or personal data in the repo; say "claimed", not "verified", for scan stamps; nothing is sent by the app; stay inside Tier A; nothing from the Cut list.
```

---

## Prompt 2: fix the UI (edit the list first: delete any line you do not want)

```
Audit received. Do these fixes now, in this order, and nothing else.

1. /lane: make it match Stitch screen 3 and docs/UI_SPEC.md C3. Use LaneMap and QuestSheet (DM Sans; paper, ink, amber, teal), MapLibre with the CARTO Positron style, tilt about 50 degrees, attribution visible, amber collected pins, dashed "?" pins, the teal you-are-here dot, the "Visit 1 more shop on your lane" sheet with its "Why this quest" line, and a tap on a collected pin opening /shop/[code]. Remove the Alexandria-style quest components, the "Pay with Paytm & Collect" simulation, the collectible badges and the quest percentage text, unless the spec needs something in them. Keep whatever already works (marker logic, data flow).
2. Landing page (/): keep the structure the teammate built, but remove every "verified" claim and any number or promise that is not in docs/CONTEXT.md, remove blue, gradients and glass blur, and use only the Stitch tokens and DM Sans. Keep the footer line "Concept prototype, not affiliated with Paytm". If this takes more than about 45 minutes, replace the page with the small landing described in docs/UI_SPEC.md section 4.
3. Phone numbers in wa.me links: remove the hard-coded dummy numbers. In mock mode use https://wa.me/?text=<message> (no number); a real number will come from the database later. Search the whole repo for any other phone-like string.
4. parseUpiQr in src/lib/qr.ts: fix the double decoding, keep the masking, and add vitest tests for the two fixtures in docs/RESEARCH.md section A and for a name containing a percent sign. Run npm test.
5. Delete dead code. Fix every build and lint error from the audit so npm run build and npm run lint both pass. Remove the db:push and db:seed scripts until Phase 2 adds those tools. Fix the ESLint config if needed.
6. If CLAUDE.md or any doc lost its formatting or a rule, restore it from git history.
7. Update the "Current status" section of CLAUDE.md truthfully. Commit in small steps with clear messages on the current branch.

Then give me a CHANGES report: a table of file, what changed, why. Then list every deviation from the audit that you did NOT fix. Do not start the backend. Wait for my approval (Checkpoint 1).
```

---

## Prompt 3: backend and deploy (after Checkpoint 1, with Supabase and Vercel ready)

```
UI approved. My .env is filled in (DATABASE_URL is the transaction pooler string and DATABASE_URL_SESSION is the session pooler string; see docs/DEPLOY.md). Do Phases 2 and 3 of docs/PLAN.md:
- Add drizzle-orm, postgres, drizzle-kit, zod and tsx (pin exact versions, record them in README.md). Create the schema from docs/ARCHITECTURE.md section 4 with row level security on and no policies, run db:push, and write src/server/seed.ts (a sample lane with every row flagged is_sample).
- Build the route handlers under app/api from docs/ARCHITECTURE.md section 6, in this order: health, shops/{code}, join (one create_visit(shop, customer, source) function; one stamp per customer per shop per local day), passport, consent/revoke, stop/{stop_token}, merchant onboard (parse the UPI QR on the server; never log a UPI ID), me, dashboard, feed (polled every 3 seconds), special, customers (masked phones, opaque customer_ref), scoreboard. Dev routes only with DEV_TOKEN. zod on every input. Node runtime. Postgres through the transaction pooler with prepare: false.
- Phase 3: replace the mock calls in src/lib/data.ts with real calls through src/lib/api.ts; keep mock data only in src/lib/mock/ behind the ribbon; show the ribbon whenever sample rows are in a response; make /api/health report data_mode honestly.
- Deploy to Vercel: set the function region next to my Supabase region, set PUBLIC_BASE_URL, and do not put DATABASE_URL_SESSION on Vercel. Run a real stamp end to end and show me the real output.
Stop at Checkpoint 2 with instructions for testing on my phone using the Vercel URL (the camera needs HTTPS). End with a CHANGES report. Do not start the agent.
```

---

## Prompt 4: weather and agent (after Checkpoint 2 passes)

```
Checkpoint 2 passed. Do Phases 4 and 5 of docs/PLAN.md: the lane passport from the database, and weather from Open-Meteo cached for 30 minutes in the weather_cache table. Then the growth agent from docs/AGENT.md: rules mode first, then single, then loop, with the tools, the guardrails in code (consent, caps, candidate IDs, language, fact checks, message length), the trace saved with each run, and the automatic fallback loop to single to rules. My provider and key are in .env and on Vercel (LLM_PROVIDER, LLM_MODEL, LLM_API_KEY). Set maxDuration on the agent route. Test tool calling with our real tools, and show me Hindi and Marathi messages from two models so I can have them read. Save a cached plan for the demo shop. Stop at Checkpoint 3: show me the trace, the three modes, and any fallback that triggered. End with a CHANGES report.
```

---

## Prompt 5: polish and demo (after Checkpoint 3)

```
Do Phases 6 and 7 of docs/PLAN.md: the scoreboard with the honest 7-day count, the neighbours screen, the poster print layout, Hindi and Marathi strings for customer screens, the customer list, and demo hardening (offline and slow-network states, camera fallbacks, cached plan, hotspot check). Then help me rehearse docs/DEMO_SCRIPT.md. Give me a final list of what is real and what is sample, so I can say it out loud, and update CLAUDE.md and README.md to match. End with a CHANGES report.
```
