# Phir Aana — mentoring round presentation

**Format:** under 5 minutes: problem → how we solve it → a real case → live demo (2 min) → why it's different → status and our questions. Then Q&A.

## Open the deck
- Double-click `presentation/index.html` (Chrome or Edge). One file, screenshots built in, works offline (the font loads from Google Fonts when online).
- **← →** (or Page Up / Page Down) or the **◀ ▶** buttons to move; **F** or **⛶** for full screen.
- PDF: Chrome → Print → Save as PDF, landscape, margins none, background graphics on.

## Slides (7)
| # | Slide | Time |
|---|---|---|
| 1 | Title: the "what next" after the payment alert | 0:15 |
| 2 | The problem | 0:40 |
| 3 | How we solve it (customer row, shop row) | 0:35 |
| 4 | A real case: one morning at Sharma Tea Stall | 0:30 |
| 5 | Live demo (6 steps) | 2:00 |
| 6 | Why it's different + why the AI is safe | 0:40 |
| 7 | Status and our questions for mentors | 0:20 |

## Files
- `SCRIPT.md`: what to say on every slide, with demo actions and timing
- `PITCH_NO_SLIDES.md`: a talking pitch with no deck (30-second and 5-minute versions), showing the app on a phone; what to say when the mentor interrupts
- `QA.md`: likely mentor questions with short answers
- `TEAM_CHECKLIST.md`: setup, phones and backups
- `deck_template.html`: edit slide text here, then rebuild
- `screens/`: real app screenshots (no mock-ups)

## Rebuild after changes
With the app running (`npm run dev`) and the sample lane seeded:
```powershell
node presentation/capture_screens.mjs    # retakes real screenshots (creates and deletes one test customer)
node presentation/build_deck.mjs         # rebuilds index.html from deck_template.html
```

## Where the facts on the slides come from
| Fact | Source |
|---|---|
| Plan checks (3–5 PM, 9 customers, Meena Bakery 143 m, Amit 12 days) | Real app output on the seeded **sample** lane (screens/m2_plan.png) |
| AI promised free chai to customers 2 and 4 stamps away; code replaced it | Real trace from a live Groq run, 29 Nov 2026 (also in `docs/RESEARCH.md`) |
| Max 3 messages a day, 1 per customer per week | `src/config.ts` (`maxProposalsPerShopPerDay`, `customerCooldownDays`), enforced in `src/server/agent/` |
| 35 automated checks pass | `npm test` |
| Plan in about 2–3 s | Measured live with Groq gpt-oss-120b (`docs/RESEARCH.md`) |
