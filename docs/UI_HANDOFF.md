# UI handoff: the teammate's Antigravity build

Written 2026-11-28 evening, from reading the code right after `git pull`. **Nothing here was built or run yet**: the first job in Claude Code is to verify every line below (`prompts/CLAUDE_CODE_SESSION.md`, prompt 1). Ratings are our own judgement, not measurements.

## What exists

- Stack in `package.json`: Next.js 15.1.0, React 19.0.0, Tailwind 3.4.17, MapLibre GL 4.7.1, jsqr 1.4.0, qrcode 1.5.4, lucide-react 0.468.0. vitest is installed but there are no tests yet.
- 12 routes: `/`, `/j/[code]`, `/lane`, `/shop/[code]`, `/x/[token]`, `/merchant`, `/merchant/new`, `/merchant/plan`, `/merchant/customers`, `/merchant/scoreboard`, `/merchant/qr`, `/merchant/enter`. Not built: `/merchant/neighbours` (Tier B) and `/dev` (left out on purpose for this phase).
- Data: `src/lib/data.ts` returns mock data from `src/lib/mock/data.ts`; types in `src/lib/types.ts`; `src/lib/qr.ts` (UPI QR parser and masking); `src/lib/wa.ts` (`wa.me` links and phone masking); `src/config.ts` replaces `config.yaml`.
- The ribbon "SAMPLE UI FIXTURE — not real data" shows on 9 screens. Mock shop codes: `SHARMA`, `MEENA1`, `RAVI01`; `notfound` gives the not-found state.
- The code arrived on `main` (the teammate's note said branch `ui-phase1`).

## Known deviations (not fixed yet)

| # | Where | Problem | Our rating |
|---|---|---|---|
| 1 | `app/lane/page.tsx`, `src/components/quest/*` | The lane map uses the "Alexandria" theme: Inter and Noto Serif fonts, hard-coded blue `#094CB2` gradients, backdrop blur. The Stitch-style `src/components/LaneMap.tsx` and `QuestSheet.tsx` exist but nothing imports them. | blocks the demo look |
| 2 | `src/components/quest/MerchantDetailSheet.tsx`, `src/components/landing/HowItWorksSection.tsx`, `HeroMapVisual.tsx` | A "Pay with Paytm & Collect" payment simulation and "collectible" badges, which are not in our plan. The landing page says "verified eligible Paytm transactions", which breaks hard rule 5 (scan stamps are only "claimed"). | fix before demo |
| 3 | `app/page.tsx`, `src/components/landing/*` | A long marketing landing page (7 sections, some blue, gradients, blur) instead of the small landing in `docs/UI_SPEC.md`. Its footer line "not affiliated with Paytm" is correct: keep it. | fix before demo |
| 4 | `app/merchant/page.tsx`, `app/merchant/plan/page.tsx`, `app/shop/[code]/page.tsx`, `src/lib/mock/data.ts` | Hard-coded dummy phone numbers (`919800000010`, `919876543210`) inside `wa.me` links. A tap could open a chat with a real person. In mock mode use `https://wa.me/?text=<message>` with no number. | fix before demo |
| 5 | `src/lib/qr.ts` | The payee name is decoded twice (`URLSearchParams` already decodes), and there are no tests. | minor |
| 6 | `package.json`, `.eslintrc.json` | `db:push` and `db:seed` scripts point at tools that are not installed until Phase 2; ESLint 9 is paired with an old-style config. | minor |
| 7 | `CLAUDE.md` | The teammate's edit indented every line by 4 spaces. Restored on 2026-11-28; check `git diff -w` for anything else that changed. | minor |

The user said (2026-11-28) that wrong wording from the Stitch export can wait while the UI comes first. It still has to be fixed before the demo: hard rule 5 in `CLAUDE.md` does not change.

## Status and what to do next

Checkpoint 1 (UI approved) is **not passed**. Follow `prompts/CLAUDE_CODE_SESSION.md` in order: prompt 1 (audit and run, changes nothing), then prompt 2 (fix the UI), then the user approves. Only then start the backend (prompts 3 to 5). After every task, end with a CHANGES report in plain words.
