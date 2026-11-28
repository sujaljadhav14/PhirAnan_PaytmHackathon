# Context — everything decided so far

Written 2026-11-28 from the planning conversation. This is the "why" behind `CLAUDE.md`. If a decision changes, update the Decisions log in `CLAUDE.md` too.

## 1. The event and the brief

- **Event:** Paytm Build for India AI Hackathon, Mumbai. 29 Nov 2026, Paytm Marol, Andheri East. Team "Bet-ters" was selected for the on-site round. The PPT deadline (26 Nov) has passed and the deck is done.
- **Track 1: Merchant Growth AI.** Build the AI business partner for every Paytm merchant.
- **Organisers' guidance as the user relayed it:** avoid ideas copied from others; integrating with apps people already use (for example scanning the Paytm QR) is welcome; an AI autonomous agent is fine but do not spend time building or training a model.
- **Competition:** about 50–60 teams expected; perhaps 10 pick the same problem statement, mostly sales, marketing or analytics dashboards. The differentiator must be visible in the demo.
- **Pitch deck sections:** title, problem statement, proposed solution, technology / tech stack, USP, impact and benefits, business model.
- **Unknown:** build start time, whether pre-built code is allowed, pitch length, judging criteria weights. Ask the organisers.

## 2. The idea in plain words

Small shops get a payment alert (₹180 received) and then nothing: they do not know who that was or whether they will come back. Growth for a small shop has three parts: **new customers, repeat customers, and filling slow hours.** Paytm gives the shop the payment; nobody gives the shop the "what next".

Phir Aana is the "what next":

1. The customer pays with the shop's normal Paytm QR (scan 1, not ours).
2. A second QR next to it, the shop's **Phir Aana join QR** (scan 2, ours), opens a web page (no app install). The customer enters a mobile number, picks a language and optionally consents to WhatsApp offers from that shop only. They get a stamp.
3. The customer's **lane passport** shows the shops on that lane as pins on a tilted map. Collected shops are filled; unvisited ones show as "?". A weekly quest gives a reason to visit a neighbour.
4. The shop owner's dashboard shows stamps live. A **growth agent** proposes up to 3 messages a day with the reason for each ("came 4 times, last visit 11 days ago; rain 5–8 PM"). The owner taps once and WhatsApp opens with the message ready.
5. A **scoreboard** says, honestly, how many customers came back within 7 days of a message and how many new customers arrived through a neighbour's link.

## 3. Why this shape (differentiation)

- Most teams will build a dashboard or a chatbot that tells the merchant numbers. This closes the loop: it **acts** (a ready WhatsApp message) and **measures** (returns), and it works across shops on a lane, not one shop in isolation.
- It uses apps merchants and customers already use: Paytm QR, WhatsApp, a mobile browser.
- It is not a trained model: an LLM with tools plus code-enforced guardrails, with a visible **agent trace** (the "wow" moment: judges see what it checked and why).
- Privacy by design: consent per shop, revocable, no cross-shop sharing of customer data.

## 4. The two stamp versions

- **V1 (build first): two-scan.** The Paytm QR is only for paying; we never see that scan. Our join QR is a plain link `…/j/<shopcode>`. The stamp is **claimed**, not payment-verified. Anti-fake: one stamp per customer per shop per day, a generous location check that never blocks, and the merchant marking rewards as given.
- **V2 (if a teammate gets Paytm gateway test keys): one-scan.** Our page takes the amount and opens Paytm Payment Gateway checkout; Paytm's callback and Transaction Status API confirm payment; the stamp is created automatically as `paytm_verified`. Dynamic per-transaction QR from Paytm is enterprise-only, so it is not usable. Staging endpoint is `securestage.paytmpayments.com` with test MID and merchant key from the dashboard (unverified for hackathon teams).
- Both versions call the same `create_visit(shop, customer, source)`.

## 5. Final feature list (max 5) and the cut list

1. **Join and stamp** by scanning the shop's join QR (web page, no install, one tap on repeat visits).
2. **Lane passport** (tilted map, collected pins, weekly quest) for the customer.
3. **Growth agent** daily plan with reasons, trace and one-tap WhatsApp.
4. **Neighbour quests:** the agent matches complementary shops on a lane and proposes messages that send a shop's own consenting customers to a neighbour (with the neighbour's link).
5. **Honest scoreboard** (returned after message; new via neighbour).

Plus the small "Today at my shop" one-liner that feeds the agent and the passport.

**Cut:** see `CLAUDE.md`.

## 6. Honest weaknesses and how the product answers them

| Weakness | Answer in the product or the pitch |
|---|---|
| Daily-need shops (kirana, chai) do not need nudges | Target shops with spaced visits: salons, bakeries, cafes, tailors, repair. Say so. |
| Customers may not want to share a number | Consent is optional; stamp works without it; value for the customer is the passport and rewards. Unproven: say we have not tested conversion. |
| Cold start for the lane network | Seed one lane for the demo (clearly labelled sample data) plus real shops created live. |
| Competing neighbours | Match complementary categories only (tea with bakery, cafe with salon); opt-in. |
| Heavy WhatsApp use can get a number flagged | The merchant taps each message; caps of 3 per day and 1 per customer per week. |
| "Is it just a CRM with a cron job?" | The difference is the agent's reasoning with visible trace, lane-level neighbour matching, and the passport. Do not oversell autonomy. |
| No evidence of uplift | The scoreboard measures returns with a caveat; we make no uplift claim. |
| Fake check-ins | One stamp per day, location check, merchant control; V2 gives verified stamps. |
| Data-protection law | Consent text is plain, per shop, unticked by default, revocable; we make **no** compliance claim. |
| Merchant already has WhatsApp Business features | Be honest: WhatsApp Business has broadcast and labels. We have not compared Paytm's own merchant app. Our edge is the lane network and the reasoned daily plan. |

## 7. Ratings (my judgment, not data; do not quote to judges)

Overall: 5/10 as first described, 7/10 as sharpened.

| Criterion | As first described | Sharpened |
|---|---|---|
| Track fit | 6 | 8 |
| Originality | 8 | 7 |
| Buildable in the time | 3 | 6 |
| AI substance | 4 | 6 |
| Demo wow | 7 | 8 |
| Real-world value | 4 | 5 |

## 8. Existing assets

- Pitch deck (Slides artifact): https://claude.ai/artifact/Ji3nimH45Y7n7wsTQAoHDt — describes the earlier "regulars club" version plus concept mockups; update it only when the user asks.
- Customer-map concept (Design artifact, 3 mobile screens: stamp collected, lane map, shop card): https://claude.ai/artifact/Bp4hXLrZBZ4t3EQZ4corw8 — visual reference for the customer screens. Tokens are copied into `docs/UI_SPEC.md`.
- Earlier project in the same style of working: FloodRoute (won HackAMatch). Same discipline: honest data, visible ribbons, one source of truth for logic.

## 9. Allowed and not-allowed claims

- Allowed: "Stamps are claimed by scan; with Paytm checkout they become verified." "No model training; an LLM with tools and guardrails." "Merchant taps send; nothing goes out by itself." "Came back within 7 days of a message (not proof it caused it)." "4.9 crore registered merchants and 1.51 crore merchant subscriptions, Q4 FY26 (Paytm)" — only with a source line and the same wording as the deck.
- Not allowed: uplift or revenue numbers; "AI predicts customers"; "WhatsApp integration" (it is a prefilled link); "compliant with" any law; unsourced market sizes; real customer names or numbers in demos.

## 10. Glossary

- **Lane:** a cluster of nearby shops (default radius 500 m), the unit for the passport and quests.
- **Stamp / visit:** one claimed (or verified) visit of a customer to a shop on a day.
- **Nudge / proposal:** one proposed message for one customer, approved or skipped by the merchant.
- **Agent run:** one execution of the growth agent, with its trace.
