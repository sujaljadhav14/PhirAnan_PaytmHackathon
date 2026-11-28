# UI-only prompt for Antigravity (teammate)

Steps for the teammate:

1. `git clone https://github.com/sujaljadhav14/PhirAnan_PaytmHackathon.git` and open the cloned folder in Antigravity. Node 20 or newer must be installed.
2. Start a new agent chat in that folder and paste everything inside the box below.
3. When it finishes, push only the branch it made (`ui-phase1`) and tell the owner.

The rest of the project (database, API, agent, deploy) is built later in Claude Code. This prompt builds the UI only.

```
You are building ONLY the user interface of "Phir Aana", a hackathon prototype for the Paytm Build for India AI Hackathon (Track 1: Merchant Growth AI). The event is tomorrow (29 Nov 2026), so speed matters: a working, honest, good-looking UI beats breadth. Everything you need is already in this repo. Do not ask me to re-explain anything that is written in it.

READ FIRST, fully and in this order: CLAUDE.md (written for another coding tool: follow its hard rules and scope rules, ignore its tool-specific working-style lines), docs/CONTEXT.md, docs/UI_SPEC.md, docs/ARCHITECTURE.md (section 2 repo layout; sections 4 and 6 only to shape your types), docs/PLAN.md (Phase 0 and 1 only), config.yaml.

VISUAL SOURCE OF TRUTH: design/stitch/stitch_phir_aana_shop_loyalty_web_app/
- warm_paper_ink_street_loyalty/DESIGN.md holds the design tokens and component rules (colours, DM Sans, 2 px borders, hard offset shadows, radii, bottom sheet, chips, buttons, stamps, inputs). Put these tokens into the Tailwind theme.
- Folders 1. to 11. each have screen.png (the picture to match) and code.html (Tailwind markup to port). Do not ship the Tailwind CDN script, the inline tailwind.config or the Material Symbols link; rebuild with the real Tailwind theme and an icon library (lucide-react) or inline SVG.
- Ignore the alexandria/ folder (an unrelated default Stitch theme with blue, serif and glass, which we ban) and image.png_1 to image.png_3.
- design/stitch/reference/ has c2-stamped.png, c3-lane.png and c4-shop.png (the target look for the customer screens) and rejected-brief3-basic.png (what NOT to build).

STITCH TEXT THAT BREAKS OUR RULES. Match the Stitch look and layout, but use only the wording in docs/UI_SPEC.md. Remove or replace:
- Every "verified" word, badge or icon (screens 7, 8 "5 verified", 9, 10, 11). Scan stamps are "claimed"; nothing is "verified" in V1.
- Screen 8: the "DAILY DISPATCH" label.
- Screen 9: "Neighborhood counter active", "+14% vs last wk", and the invented list (Corner Bakery, Press Craft Books). Keep three cards: 23 Stamps this week; 3 of 8 messages were followed by a visit within 7 days, with the note "That is a count, not proof the message caused the visit."; 2 New customers from neighbours.
- Screen 10: the left menu must be exactly Today, Plan, Customers, Scoreboard. Remove "Merchant Desk", Overview, Live Counter, Punchcards, Patron Ledger, Rewards Pool, Terminal Setup, "Counter Display", "Live Stream", "Projector HDMI-1", "Terminal #01 Active", "Frameless Desktop Engine", the clock, "Terminal Live Sync", "Morning Service", "+1 vs y'day", "Avg 4.2d freq", "Real-time ledger", the "Post" button, "Merchant verified via Phir Aana Local Network", "TERMINAL_ID", and "2 automated retention nudges queued" (nothing is automated: the owner taps send). No backdrop blur.
- Screen 11: remove "Live Counter Display", "Terminal 01", "PROJECTOR FEED LIVE", "10 stamps = 1 cutting chai free" (the reward comes from the shop's own reward line), "Every stamp is verified instantly at the register.", "Welcome reward unlocked", "Added physical loyalty card to wallet", the "Ananya collected stamp 2" row and "Syncing live via Local Merchant Bridge". Keep the QR card, "Scan after you pay to collect a stamp", the shop name, the big "12 stamps today", and a live list ("Priya just joined", "Rahul just joined", with times).

SCOPE: UI only. Do NOT build a database, Drizzle, API route handlers, src/server/, the AI agent, auth, deploy config or env handling. No keys. No real data.
Do:
1. Scaffold ONE Next.js app (App Router, TypeScript, Tailwind) at the repo root, keeping the existing folders and files. Use next/font for DM Sans (400, 500, 700). Add only maplibre-gl, jsqr, qrcode and an icon library. Pin exact versions and record them in README.md under "Versions".
2. Convert config.yaml into src/config.ts (same keys, typed), then delete config.yaml.
3. Create the routes from docs/UI_SPEC.md section 4, with the file layout from docs/ARCHITECTURE.md section 2: /, /j/[code], /lane, /shop/[code], /x/[token], /merchant/new, /merchant, /merchant/plan, /merchant/customers, /merchant/scoreboard, /merchant/qr, /merchant/enter (stub). Skip /dev and app/api. Build /merchant/neighbours only if time remains.
4. Map Stitch screens to routes: 1 to /j/[code]; 2 is the same route after "Get my stamp"; 3 to /lane; 4 to /shop/[code]; 5 to /merchant/new (scan step); 6 to /merchant/new (final step), with a shop-details step between them built from UI_SPEC M2 in the same style; 7 to /merchant; 8 to /merchant/plan; 9 to /merchant/scoreboard; 10 is the same merchant pages at 1024 px and wider (left rail, live list in the centre, plan on the right); 11 to /merchant/qr. Screens not in Stitch (/x/[token], shop details, /merchant/customers, the landing page) are built in the same style from docs/UI_SPEC.md.
5. Build the components listed in docs/UI_SPEC.md section 7 once, with typed props. Pages get data from src/lib/data.ts, which returns mock data for now (types in src/lib/types.ts), so the backend can replace it later without touching components. Mock data lives ONLY in src/lib/mock/. Every screen that shows mock data has the visible ribbon "SAMPLE UI FIXTURE — not real data". Stitch's small "Concept screen with sample data" caption may stay.
6. Mock behaviour: the join form validates the number, then shows the stamped state; an "already stamped today" state; the lane map; the shop card with a wa.me link built in src/lib/wa.ts; the plan screen, where "Make today's plan" shows a mock trace appearing step by step (UI_SPEC M5) and then proposal cards with Send on WhatsApp (opens the wa.me link), Skip and Copy message; the scoreboard, including the "too few messages" state; a live feed on /merchant that adds a mock row every few seconds.
7. Lane map: MapLibre GL with the CARTO Positron style, tilted about 50 degrees, attribution visible, HTML markers styled like the Stitch pins (amber collected pin with initial, dashed "?" uncollected pin, teal you-are-here dot), warm paper tint. If the map cannot load, show the illustrated block map from the screen 3 code as a fallback.
8. QR scanner on /merchant/new: getUserMedia plus jsqr, with "Upload a photo of the QR" and "Type details instead" fallbacks and a camera-denied state. Parse the QR text in src/lib/qr.ts: read only pa and pn, URL-decode pn, ignore all other fields. It must handle upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall and the same with &mc=5812&tr=abc123&cu=INR added. Never display or log a full UPI ID: mask it.
9. Every screen handles: loading skeleton, empty, error with retry, offline, camera denied, already stamped, shop not found.
10. Layout: customer routes are mobile-first at 390 px, as a centred 480 px column on wide screens. Merchant routes work at 390 px (bottom tab bar) and 1366 px (left rail). Respect safe areas, visible keyboard focus and reduced motion; body text must meet WCAG AA contrast; tap targets at least 48 px.

RULES (the full list is in CLAUDE.md): no fabricated data or numbers outside the labelled mock; no real phone numbers or UPI IDs anywhere (mask like +91 98•••• ••210); say "claimed", never "verified"; show "You tap send. Nothing goes out by itself." under agent output; no blue anywhere, no gradients except the soft top fade on the map, no glass blur, no emoji; nothing from the Cut list in CLAUDE.md (ordering, catalog, OTP, chat assistant and so on).

GIT: work on a new branch called ui-phase1 and commit in small steps. Do not push to main, do not force-push, do not delete anything in docs/. When I say "push", push only ui-phase1.

FINISH: stop when the UI is done. Run npm run build and npm run lint and fix every error. Then report: the commands to run it (npm install, npm run dev), the route list with what is mocked, any deviation from the docs, and screenshots of every screen at 390 px and of the merchant screens at 1366 px if you have a browser tool. Update the "Current status" section of CLAUDE.md and tick the Phase 1 boxes in docs/PLAN.md. Then wait for my feedback.
```
