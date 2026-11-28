# Kickoff prompt for Claude Code

Open this folder (`D:\Project\Hackthon\PhirAana`) in Claude Code, start a **new chat**, and paste everything inside the box below.

Before you paste: if you have Stitch exports, put them in `design/stitch/` (PNG + HTML/CSS + tokens, names in `docs/STITCH_PROMPT.md` Part 5). If you have none yet, paste anyway: Claude will build from `docs/UI_SPEC.md` and you can swap in the Stitch look later. In parallel, do the Supabase / GitHub / Vercel steps in `docs/DEPLOY.md` (about 20–30 minutes); Phase 1 does not need them.

```
You are the only coder for Phir Aana, a hackathon prototype for the Paytm Build for India AI Hackathon (Track 1: Merchant Growth AI). The event is tomorrow, 29 Nov 2026, so time is short: a working, honest, good-looking V1 beats breadth. I (the user) relay, test on my phone, and decide.

1. Read these files fully, in order, and do not ask me to re-explain anything in them:
   CLAUDE.md, docs/CONTEXT.md, docs/ARCHITECTURE.md, docs/AGENT.md, docs/UI_SPEC.md, docs/PLAN.md, docs/DEPLOY.md, docs/DEMO_SCRIPT.md, docs/RESEARCH.md, config.yaml, .env.example.
   The Stitch UI exports (if any) are in design/stitch/ and are the visual reference.

2. Check my machine: Node, npm, git. I am on Windows with PowerShell. If something is missing, tell me the exact install step. Run `git init` if this is not a repo.

3. Do Phase 0 and Phase 1 from docs/PLAN.md only:
   - Scaffold ONE Next.js app (App Router, TypeScript, Tailwind) at the repo root, with DM Sans, the tokens from docs/UI_SPEC.md, and all routes from docs/UI_SPEC.md section 4. Convert config.yaml into src/config.ts (same keys), then delete config.yaml. Add the Drizzle + postgres.js setup and /api/health, but do not build backend logic yet.
   - Build every customer and merchant screen from docs/UI_SPEC.md on mock data in src/lib/mock/, with the visible ribbon "SAMPLE UI FIXTURE — not real data". Mobile at 390 px and desktop at 1366 px. Include loading, empty, error, camera-denied and already-stamped states.
   - Lane map with MapLibre GL (CARTO Positron style, tilted, attribution visible).
   - Merchant QR scanner screen using jsqr and getUserMedia, with the upload-a-photo and type-details fallbacks. If you can, make it decode a real UPI QR image already (the format is in docs/RESEARCH.md section A).
   - Do not wait for my Supabase and Vercel setup. When I give you the connection strings (docs/DEPLOY.md), do the first deploy check from docs/PLAN.md Phase 0.

4. Stop at Checkpoint 1 and report in plain words: how to run it (PowerShell commands), the list of routes, what works, what is mocked, and any deviation from the docs. Include screenshots at 390 px and 1366 px if you can take them. Then wait for my approval or my changes.

Rules that matter most (the full list is in CLAUDE.md): no fabricated data or numbers; mock or sample data is always labelled; no keys or personal data in the repo; no phone numbers or UPI IDs in logs or commits; say "claimed" not "verified" for scan stamps; consent and caps are enforced in code; nothing is sent by the app (WhatsApp links open for the merchant to tap); server-only code stays in src/server/; stay inside Tier A; never build anything on the Cut list. Update the "Current status" section of CLAUDE.md and tick boxes in docs/PLAN.md as you go, and commit after the phase.
```

## Next prompts (after Checkpoint 1)

**After you approve the UI (and the deploy steps are done):**
```
UI approved and my Supabase and Vercel setup is done (.env is filled in). Do Phases 2 and 3 from docs/PLAN.md: tables with drizzle-kit, backend core as route handlers, then wire the UI to the API and remove the mocks. Deploy to Vercel and show me real output from a real stamp. Stop at Checkpoint 2 with instructions to test on my phone using the Vercel URL.
```

**Then the agent:**
```
Checkpoint 2 passed. Do Phases 4 and 5: passport and weather (cached in the database), then the growth agent in rules mode first, then single, then loop. My LLM provider and key are in .env and on Vercel (LLM_PROVIDER, LLM_MODEL, LLM_API_KEY). Set maxDuration on the agent route. Stop at Checkpoint 3 and show me the trace and the three modes working, plus any fallback that triggered.
```

**Then polish:**
```
Do Phases 6 and 7, then help me rehearse docs/DEMO_SCRIPT.md. List what is real and what is sample so I can say it out loud.
```
