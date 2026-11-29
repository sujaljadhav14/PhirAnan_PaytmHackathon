# Phir Aana — speaker script (one speaker, under 5 minutes)

**How to use this file.** Each slide has three parts:
- **Say:** the words to speak. **Bold** marks the words to stress. *Italic* lines are actions, not words.
- **What this slide means:** the idea in plain language, so you understand it instead of memorising it.
- **Remember:** the one thing the mentor should take away.

**Timing (total 5:00)**

| # | Slide | Time | Ends at |
|---|---|---|---|
| 1 | Title | 0:15 | 0:15 |
| 2 | The problem | 0:40 | 0:55 |
| 3 | How we solve it | 0:35 | 1:30 |
| 4 | A real case | 0:30 | 2:00 |
| 5 | Live demo | 2:00 | 4:00 |
| 6 | Why it's different | 0:40 | 4:40 |
| 7 | Status and our questions | 0:20 | 5:00 |

**The whole story in one breath:** *A small shop gets a payment alert and then nothing. With one extra scan the customer collects a stamp; every morning an AI plan tells the owner which 3 customers to bring back, with what message and why; the owner taps once and WhatsApp opens. Safe, honest, and built on the Paytm QR they already have.*

**Setup before you start** (details in `TEAM_CHECKLIST.md`)
- Deck: `presentation/index.html`, full screen (press **F**), on slide 1.
- Laptop tab 2: the sample shop's **QR page** (`/merchant/qr`, projector view) of Sharma Tea Stall.
- Merchant phone (or laptop tab 3): Sharma Tea Stall **Plan** page open.
- Customer phone: camera app ready to scan the QR on the screen.

---

## Slide 1 — Title · 0:15

**Say:**
"Hi, we're Team Bet-ters, and this is **Phir Aana**, which means *come again*.
Every small shop in India gets the same message many times a day: **'₹180 received.'** And then nothing. Phir Aana is the **what next** after that payment alert."

**What this slide means:** we open with a moment every Paytm person knows (the Soundbox / payment alert) and name the gap after it. The two phones show the customer's stamp and the owner's daily plan: the two sides of the product.

**Remember:** Phir Aana is the "what next" after "₹180 received".

*→ next*

## Slide 2 — The problem · 0:40

**Say:**
"Think of the chai stall, the bakery, the salon next door. One owner, no marketing team.
When someone pays, the shop knows **it got paid**, but not **who paid**, and not **whether they'll ever come back**. The customer is anonymous the moment they walk out.

For these shops, growth is just three things: **new customers, repeat customers, and filling quiet hours**.
Today's tools give them charts, or a bulk broadcast to everyone. Nobody tells the owner the one thing they need each morning: **which three customers should I message today, what should I say, and why?**"

**What this slide means:**
- **The user:** the owner of a small, repeat-visit shop.
- **The gap:** payment data exists, but it ends at the payment. No memory of the customer, no next action.
- **The question in the yellow box** is exactly what our product answers. Point at it.

**Remember:** the problem is not data; it's the missing next step.

*→ next*

## Slide 3 — How we solve it · 0:35

**Say:**
"Here's how it works.
On the **customer** side: they pay with the shop's Paytm QR as usual. Next to it is the shop's **Phir Aana QR**. One scan, a phone number, a language, and an optional *yes* to offers from this shop only. **No app.** They collect a **stamp**, and they see a **lane map** of the other shops nearby with a weekly quest.

On the **shop** side: the stamp appears on the owner's dashboard in seconds. Every morning an **AI plan** picks who to bring back, when, and why, in the customer's own language. The owner **taps once** and WhatsApp opens with the message ready. A scoreboard shows, honestly, who came back."

**What this slide means:** the top row (amber) is the customer journey; the bottom row (teal) is the owner's. The line under it is the loop: Join → Remember → Decide → Act → Measure.

**Remember:** one scan, one plan, one tap.

*→ next*

## Slide 4 — A real case · 0:30

**Say:**
"Let me make it real. Sharma Tea Stall, 9 in the morning. The owner taps *Make today's plan*.
The AI checks the shop's own data: the quietest time is 3 to 5 PM, nine customers agreed to offers, no rain today, and Meena Bakery 143 metres away goes well with tea.
It proposes: **Amit hasn't come in 12 days**, send him a win-back message in Hindi, and here is the reason and an English line for the owner.

And one thing we're proud of: in testing, the AI wrote *'one more visit and your chai is free'* to customers who were **two and four stamps away**. **Our code caught it** and replaced it with a safe template. The AI can't promise what the shop didn't offer."

**What this slide means:**
- This is real output from our app on the **sample lane** (the screen is marked "SAMPLE DATA").
- The "caught it" story is true and recorded in the trace: it proves the guardrails are in code, not just in the prompt.

**Remember:** the AI suggests; code checks; the owner decides.

*→ next*

## Slide 5 — Live demo · 2:00

**Say (while doing):**
"Let's do it live." *(switch to the app)*

1. *(Laptop shows the QR page.)* "This is the shop's join QR. **Could one of you scan it?**" *(or the teammate scans)*
   "Enter any number, pick a language, and tap **Get my stamp**."
2. *(Point at the projector list.)* "There: **'… just joined'**, live, within a few seconds. The owner sees every stamp."
3. *(Customer phone.)* "Now the customer taps **See my lane**: the shops they've collected, question marks for the ones they haven't, and this week's quest."
4. *(Merchant phone, Plan page.)* "Now the owner. **Make today's plan.** Watch the checklist: quiet hours, who agreed to offers, weather, neighbours, and the safety check at the end. Here's the message in Hindi, the reason, and the English line."
5. "**Send on WhatsApp.**" *(WhatsApp opens with the text.)* "The app sends nothing by itself. **The owner taps send.** That's a WhatsApp limit, and we use it as a safety feature."
6. *(Scoreboard.)* "And the scoreboard: who came back within seven days of a message. It says plainly: **not proof the message caused it**."

*(Back to the deck.)*

**What this slide means:** the six numbered rows on the slide are the six clicks. If the network is slow, keep talking over it; if something fails, use the backup in `TEAM_CHECKLIST.md`.

**Remember:** everything shown is the real app on a real database.

*→ next*

## Slide 6 — Why it's different · 0:40

**Say:**
"So why is this different?
Most tools give the owner **charts**. We give **three named customers, a reason, and a ready message**.
Others **broadcast to everyone**. We message only people who said yes, **at most three a day and once a week per person**, and those limits are enforced in code.
We work across a **whole lane**: neighbouring shops send customers to each other. Setup is **scanning the Paytm QR you already have**. And we never claim 'AI increases sales'; our scoreboard says 'came back within seven days, not proof'.

And the AI is safe to trust: rules live in code, invented numbers and promises are replaced, every step is visible, there's no model training, and if the AI is down, simple rules make the plan and it says so."

**What this slide means:** the left table compares outcomes, not features. The dark box answers the mentor's natural question: "can I trust an AI to message my customers?"

**Remember:** it does the next step, and it does it safely.

*→ next*

## Slide 7 — Status and our questions · 0:20

**Say:**
"Today it works end to end: shop setup from the Paytm QR, stamps, the live feed, the lane map, the AI plan, WhatsApp and the scoreboard, all on a real database.
Next is **one scan instead of two**: pay through Paytm checkout and the stamp becomes **verified**.
And three questions where your help would mean a lot: can hackathon teams get **Payment Gateway test keys**? Do **printed business and Soundbox QRs** carry the same name and UPI ID? And which shop types would **you** pilot first?
Thank you."

**What this slide means:** mentoring is a conversation: end with real questions, not a sales close. The verified-stamp question is our biggest unlock.

**Remember:** working today; one Paytm integration away from verified stamps.

---

## If you have only 3 minutes

Slides 1, 2 (short), 3 (short), then the demo steps 1, 2, 4, 5, then slide 7. Skip slides 4 and 6 (say one line: "the AI suggests, code checks, the owner taps send").

## Words to use, and words to avoid

| Say | Don't say |
|---|---|
| "stamp", "claimed by scan" | "verified" (only for a future Paytm-checkout stamp) |
| "came back within 7 days of a message" | "the message brought them back", "increases sales" |
| "the owner taps send" | "the AI sends", "automated messaging" |
| "no model training; an AI with tools and checks" | "our model predicts" |
| "sample data" (for the seeded lane) | anything that sounds like real customers |
