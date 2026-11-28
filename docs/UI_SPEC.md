# UI spec

Visual reference: `design/stitch/` (Stitch exports) when present; otherwise build from this file. The concept mockups for the customer screens are at https://claude.ai/artifact/Bp4hXLrZBZ4t3EQZ4corw8 (sample data, not real), with screenshots in `design/stitch/reference/`. Phase 1 builds every screen below on mock data from `src/lib/mock/` with the ribbon "SAMPLE UI FIXTURE — not real data", then stops for approval.

## 1. Design tokens

> **Stitch override:** if `design/stitch/` contains exports, they override the colours, fonts and shapes in this file wherever a Stitch screen clearly shows otherwise. The current brief (`docs/STITCH_PROMPT.md`, brief 4) deliberately reproduces the tokens below (cream paper, ink, amber, teal, DM Sans, tilted illustrated map), so section 1 and the screen descriptions in sections 5 and 6 should match the exports closely. The visual target is in `design/stitch/reference/` (`c2-stamped.png`, `c3-lane.png`, `c4-shop.png`). `rejected-brief3-basic.png` there is the generic navy/blue look we rejected; do not build that. The Stitch tokens are in `design/stitch/stitch_phir_aana_shop_loyalty_web_app/warm_paper_ink_street_loyalty/DESIGN.md`. Several Stitch screens (7 to 11) carry invented text such as "verified" badges and extra menu items: use their look, not that wording (list in `prompts/ANTIGRAVITY_UI_PROMPT.md`). Behaviour, copy rules, states and routes in this file always apply. Never add content that is not in the spec (no OTP, no "verified" badges for scan stamps, no live counters, no ID numbers).


| Token | Value | Use |
|---|---|---|
| paper | `#F7F4EC` | page background |
| card | `#FCFAF5` | cards |
| border | `#DAD3C2` | 2 px card borders |
| ink | `#101A2B` | text, primary buttons |
| muted | `#4B5566` | secondary text |
| amber | `#F2A33A` | collected pins, stamps, progress, highlights |
| teal | `#136B5E` | success, "you are here", labels, links |
| map block | `#E6DDC8` (shadow `#D2C7AE`) | map buildings |
| map park | `#CBE0D5` | map parks |
| dashed grey | `#8793A6` | uncollected "?" pins |
| sheet handle | `#B9C2D0` | bottom-sheet handle |
| ribbon | amber background, ink text | sample-data ribbon |
| danger | `#B3261E` | errors only |

Font: **DM Sans** 400 / 500 / 700 (Google Fonts). Sizes: body 16, small 14, caption 12 with 2 px letter-spacing for uppercase labels, headline 24–34. Radius: cards 16–20, buttons 16, chips 12, sheet 28 top. Buttons 56 px high (primary ink on paper, secondary 2 px ink outline); minimum tap target 48 px. Flat style with slight offset shadows (`6px 8px 0` on map blocks, `0 -8px 24px rgba(16,26,43,.15)` on sheets). No gradients except a soft fade at the top of the map, no glassmorphism, no stock photos, no emoji as UI chrome. Contrast must meet WCAG AA for body text.

## 2. Layout rules

- **Customer screens:** mobile-first at 390 px width; on wider screens centre a 480 px column on the paper background.
- **Merchant screens:** work at 390 px (single column, bottom tab bar: Today · Plan · Customers · Scoreboard) and at 1366 px (left rail navigation, live feed in the centre, scoreboard or plan on the right).
- Safe areas: respect the notch and the home bar (`env(safe-area-inset-*)`).
- Language: English UI in Tier A. Tier B adds Hindi and Marathi strings for customer screens (a small dictionary in `src/i18n/`). Sample messages are in the customer's language with an English gloss for the merchant.

## 3. Copy rules

- Plain, short, warm. Say "stamp", "regular", "lane". Never say "verified" for a scan, "AI guarantees", "increase sales", "predict".
- Every agent message shows its reason and an English gloss.
- Footer note on agent screens: "You tap send. Nothing goes out by itself."
- Scoreboard note: "Came back within 7 days of a message. Not proof the message caused it."
- Pitch pages only: "Concept prototype, not affiliated with Paytm."
- Never show full phone numbers or UPI IDs to anyone: mask (`98•••• ••210`).

## 4. Routes

| Route | Who | Screen |
|---|---|---|
| `/j/:code` | customer | C1 Join, then C2 Stamped (same route, state change) |
| `/lane` | customer | C3 Lane map |
| `/shop/:code` | customer | C4 Shop card |
| `/x/:token` | customer | C5 Stop messages (from a message link) |
| `/merchant/new` | merchant | M1 Scan QR → M2 Details → M3 Shop ready |
| `/merchant` | merchant | M4 Dashboard (Today) |
| `/merchant/plan` | merchant | M5 Plan |
| `/merchant/customers` | merchant | M6 Customers |
| `/merchant/scoreboard` | merchant | M7 Scoreboard |
| `/merchant/neighbours` | merchant | M8 Neighbours (Tier B) |
| `/merchant/qr` | merchant | M9 Poster / big QR (also the projector "live join" view W2) |
| `/merchant/enter` | merchant | token handoff from the URL fragment |
| `/dev` | dev | seed, reset, health (only when `ENV=dev`) |
| `/` | all | small landing: "I'm a customer (scan a shop's QR)" / "I own a shop" |

## 5. Customer screens

**C1 Join** (opened from the shop's QR). Header "PHIR AANA". Shop avatar (first letter on an amber circle), shop name, "Marol · Tea & snacks". Headline "Collect your stamp". Sub "You just paid here. Join in 10 seconds. No app to install." Fields: Mobile number (+91 prefix, numeric keyboard), Your name (optional), language chips English / हिन्दी / मराठी. Consent card with an **unticked** checkbox: "Send me offers and updates on WhatsApp from {shop} only. I can stop any time." and caption "We never share your number with other shops." Primary button "Get my stamp" (works without consent). Reward line: "Your 5th stamp: {reward_text}". States: **returning customer** (token found): "Welcome back, {name}" and one big button "Stamp me"; inline validation error for a bad number; shop not found; network error with retry.

**C2 Stamped.** Dashed teal ring around an amber circle with a storefront icon, tilted −6°. "You are now a regular at" + shop name. Pill "Stamp {n} on your {lane} lane". Reward progress ("2 more stamps for {reward_text}"). Card: if consented, "Offers on WhatsApp, only from this shop. Sent to +91 98•••• ••210. Stop any time from the shop's card." Buttons "See my lane on the map", text button "Not now". State **already stamped today**: "You already have today's stamp. Come back tomorrow."

**C3 Lane map.** Top 58% map tilted about 50° (MapLibre pitch; if building extrusion is unavailable a flat tilt is fine). Pins: collected = amber circle with the shop's initial and a name label; not collected = dashed grey "?" with no name; "you are here" = teal dot with halo. Top overlay: dark chip "MAROL LANE · 3 of 8 shops collected"; weather chip "Rain 5–8 PM" (hidden when unavailable). Bottom sheet (28 px radius): "THIS WEEK'S QUEST", title "Visit 1 more shop on your lane", progress bar, "Why this quest:" one sentence from code ("rain is expected 5–8 PM, so a warm snack stop is likely to be popular. Rewards are set by the shops."), "YOUR SHOPS" row of up to 3 buttons. Attribution of the map stays visible. Tap a collected pin → C4.

**C4 Shop card.** Mini map header, avatar, shop name, "Marol · 120 m away". Pills "3 visits", "Last visit 11 days ago". Card "LATEST FROM THE SHOP" with the last message sent and "In English: …". Buttons: "Message the shop on WhatsApp" (primary), "Get directions" (secondary, opens a Google Maps directions URL), text button "Stop messages from this shop". Footer "Concept screen with sample data" only on fixtures.

**C5 Stop messages.** Shop name, "You will not get WhatsApp offers from {shop} any more." and "Undo" within the session.

## 6. Merchant screens

**M1 Scan your Paytm QR.** Title "Scan your Paytm QR". Sub "Hold your shop's payment QR inside the frame. We only read your shop name and UPI ID." Camera view with a rounded viewfinder frame (Stitch draws a placeholder; the real video comes from `getUserMedia`). Buttons "Upload a photo of the QR" and "Type details instead". Permission denied state explains how to allow the camera and offers the two fallbacks. After a scan: a green check and "Found: {shop name from QR} · {masked UPI ID}".

**M2 Shop details.** "Check your shop details". Shop name (prefilled from the QR, editable; helper "Use the name customers know you by"), category chips, location ("Use my location" plus a small map preview with a draggable pin), WhatsApp number (for the "Message the shop" button), reward line (text input, example "Free chai on the 5th visit") and count stepper 3–10, checkbox "Show my shop on the lane map to nearby shoppers (shop name and location only)". Hint shown for `kirana`: "Shops people visit every day get less from reminders." Button "Create my shop".

**M3 Shop ready.** Big card with the join QR, "Scan to collect your stamp", shop name and the short URL. Buttons "Share on WhatsApp", "Print poster", "Open my dashboard", and "Open on my laptop" (shows a link with the token in the fragment and a copy button). Hint "Put this next to your Paytm QR."

**M4 Dashboard (Today).** Header: shop name, date. Three stat tiles: Stamps today, New, Repeat. **Live feed:** newest first, e.g. "Priya · 2nd visit · just now", new items animate in; "via Sharma Tea Stall" when `from_shop` is set; sample rows carry a small "sample" tag. "Today at my shop" card: 140-character input plus quick chips ("Fresh batch at 5 PM", "Quiet now, come over", "Special today: …"). Bottom tab bar on mobile; left rail on desktop. Sample-data ribbon when `data_mode = sample_mixed`.

**M5 Plan (the hero screen).** Title "Today's plan". Button "Make today's plan" (and a small mode picker in `/dev` only). While running, the **trace** appears step by step as a vertical timeline (icon, bold step name, one-line result), then up to 3 **proposal cards**: customer label, kind pill (Win back / Slow hour / Neighbour / Today's special), send window, "Why:" line, the message in the customer's language, "In English:" gloss, buttons "Send on WhatsApp" (primary), "Skip", and a small text button "Copy message" (fallback when WhatsApp does not open). Footer "You tap send. Nothing goes out by itself." Shows a fallback banner when `fallback_used` ("The AI was unavailable, so simple rules made this plan"). Empty state: "No one to message today. That's fine." with the reason.

**M6 Customers.** List: masked phone, visits, last visit, consent chip (Offers on / off), "Reward due" badge with "Mark given" (Tier B). Search box.

**M7 Scoreboard.** Tiles: Stamps this week, Regulars (2+ visits). Card "Came back after a message": "3 of 8 messages" with the note under it; when fewer than `min_messages_to_show_ratio` messages, show counts only and "Too few messages to read much into." Card "New customers from neighbours: 2". Sample ribbon when needed.

**M8 Neighbours (Tier B).** Cards: shop, category, distance, "Good match" tag for complementary categories, button "Invite on WhatsApp".

**M9 Poster / big QR.** A5 portrait print layout: shop name, big join QR, "Scan after you pay to collect a stamp", "Phir Aana". Also the **W2 projector view** at 1366 px: giant QR on the left; on the right the live feed ("Priya just joined", counter "12 stamps today") for the demo.

## 7. Components to build once

`Ribbon`, `ShopAvatar`, `StatTile`, `Chip`, `Pill`, `PrimaryButton`, `SecondaryButton`, `BottomSheet`, `LaneMap`, `Pin`, `QuestSheet`, `StampBadge`, `CameraScanner`, `TraceTimeline`, `ProposalCard`, `FeedItem`, `ConsentCheckbox`, `PhoneInput`, `LanguageChips`, `EmptyState`, `ErrorState`, `Toast`.

## 8. States every screen must handle

Loading skeleton, empty, error with retry, offline, camera denied, geolocation denied (never blocks), already stamped, shop not found, token missing (merchant → "Create or open my shop").
