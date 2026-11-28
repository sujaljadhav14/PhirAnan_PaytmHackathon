# Demo script and honest Q&A

Pitch length and format are **not known yet**; adjust after the organisers say. Below is a 5-minute demo flow with a 3-minute cut.

## Before going on (checklist)

- [ ] Vercel URL opens on both phones; `PUBLIC_BASE_URL` is that URL; Supabase project is not paused (open `/api/health`)
- [ ] Phone on hotspot as backup; laptop on the projector shows `/merchant/qr` (live join view)
- [ ] Seeded sample lane present and the ribbon visible (we say it is sample data)
- [ ] A cached agent plan exists for the demo shop (in case the LLM or network fails)
- [ ] Backup video on the laptop desktop
- [ ] Two phones: the user's (merchant) and a teammate's or a judge's (customer)

## Flow

1. **The gap (20 s).** "A shop gets a payment alert and then nothing. Who was that? Will they come back?"
2. **Onboard (40 s).** On the merchant phone open `/merchant/new`, scan the real Paytm QR. Show: the name and UPI ID were read from the QR; edit the shop name; create. The join QR appears. (If the camera fails: upload the QR photo; if that fails: type the details.)
3. **A judge joins (40 s).** The judge scans the join QR, enters a number (a dummy is fine), taps "Get my stamp". On the projector the stamp appears within seconds.
4. **The lane passport (40 s).** Open the lane map on the judge's phone: three shops collected, "?" pins for the rest, rain chip, weekly quest. "The customer's own view. Shops never see each other's customers."
5. **The agent (80 s).** On the merchant phone tap "Make today's plan". Narrate the **trace** as it fills in (slow hours, regulars, weather, neighbours, safety checks). Show three cards with reasons and the message in the customer's language with an English gloss. Tap "Send on WhatsApp": WhatsApp opens with the message ready. "We tap, not the app: that is a platform limit and also a safety feature."
6. **Scoreboard (30 s).** "Came back within 7 days of a message" with the caveat on screen, and "new from neighbours".
7. **Close (30 s).** What is real, what is sample, what is next (one-scan payment-verified stamp if Paytm gateway keys work).

**3-minute cut:** skip step 4 detail and step 6; keep 2, 3, 5.

## What is real and what is sample (say it out loud)

- Real: the QR read, shop creation, join and stamp, live feed, passport pins from the database, the agent run and its trace, the guardrails, the WhatsApp link.
- Sample: the seeded lane's other shops and the older visit history (flagged `is_sample`, ribbon visible).
- Not built: payment verification (V1), in-app ordering, anything on the Cut list.

## Questions judges may ask, and honest answers

- **How is this different from WhatsApp Business or Paytm's own tools?** "WhatsApp Business has broadcasts and labels; we have not compared every feature of Paytm's merchant app. What we add is the lane network, a reasoned daily plan with a visible trace, and the customer passport. Paytm could build this; we show the idea works."
- **Is the stamp verified?** "In this version it is claimed by scan, one per day. With Paytm checkout, the payment confirmation creates the stamp, and it is marked verified. Same event either way."
- **Do you train a model?** "No. An LLM with tools and code guardrails; outcomes are remembered in the prompt only."
- **Is it autonomous?** "It proposes; the owner decides and taps send. Caps: 3 a day, one message per customer per week, only customers who consented to that shop."
- **Why would a customer give a phone number?** "Optional. The value to them is the passport and rewards. We have not tested conversion yet."
- **Does it increase sales?** "We have not measured that. The scoreboard shows who came back within 7 days of a message and says plainly that is not proof."
- **Privacy and law?** "Consent is per shop, unticked by default, revocable from every message; no customer data is shared between shops. We make no compliance claim."
- **Will WhatsApp ban the shop?** "Messages are sent one by one by the owner from their own WhatsApp, with caps. We do not use bulk or API sending."
- **Does it work for every shop?** "Best for shops people revisit every few weeks: salons, bakeries, cafes, tailors, repair. Daily-need shops benefit less."
- **Scale?** "Demo-scale: hosted Postgres on a free plan. Not load-tested."
- **What did you build in the hackathon?** Answer from the event rules once known; be exact.

## If something breaks

- Camera denied or unsupported → upload the QR photo, else type the UPI ID.
- LLM slow or failing → the plan falls back automatically and says so; or show the cached plan.
- Wi-Fi down → hotspot; if the site or database is down, play the backup video and say so.
- WhatsApp does not open → copy the message (a "Copy message" button is on every card).
