# Phir Aana — likely mentor questions (short answers)

Answer in one or two sentences, then stop. Every fact here comes from our code, our tests or `docs/RESEARCH.md`.

## The idea

**Q: Who is the user?**
Two: the owner of a small repeat-visit shop (chai, bakery, salon, tailor, cafe), and their customers right after they pay by UPI.

**Q: What decision does it support?**
Which customers to bring back today, with which message, and which neighbouring shop to point people to.

**Q: Why would a customer scan a second QR?**
They get a stamp toward the shop's reward and a lane map of shops nearby. Honestly: we haven't tested how many customers will do it; that's what a pilot would measure.

**Q: Why not just use WhatsApp Business?**
WhatsApp Business has broadcasts and labels. We add the reasoned daily plan (who, why, when, in their language), the lane network across shops, and consent per shop with caps enforced in code.

**Q: Doesn't Paytm already do this?**
The Soundbox gives alerts and summaries; we haven't checked every feature of Paytm's merchant app. Phir Aana is the "what next" after the alert, and Paytm could build it in; we show the idea works.

**Q: Is it only for chai stalls?**
It's best for shops people revisit every few weeks: salons, bakeries, cafes, tailors, repair. Daily-need shops (kirana) benefit less, and the setup screen says so.

## The AI

**Q: Is this real AI or rules?**
Both. A real AI (Groq `openai/gpt-oss-120b`) writes the plan; code checks every message afterwards. If the AI is down, rules make the plan and the screen says so.

**Q: Do you train a model?**
No. It's an AI with tools and checks. Past results are passed in the prompt, not learned.

**Q: What stops the AI from spamming or lying?**
Code, not the prompt: only customers who agreed, max 3 a day, 1 per customer per week, only customer IDs the tools returned, invented numbers, prices and reward promises replaced by templates. We caught it promising free chai to customers 2 and 4 stamps away; the code replaced those messages.

**Q: Is it autonomous?**
No. It proposes; the owner taps send in WhatsApp. Nothing goes out by itself.

**Q: Which languages?**
Messages in English, Hindi and Marathi (Roman script). The AI's wording is used for English and Hindi; Marathi uses our template, because the AI wrote Hindi for Marathi customers in testing. A native speaker still needs to review the templates.

**Q: How fast and how expensive?**
In our tests a plan takes about 2–3 seconds. Our earlier estimate (`docs/RESEARCH.md`) is under ₹1 per plan; not measured on a real bill.

## Trust and data

**Q: Is the stamp verified?**
Not yet: it's claimed by scan, one per customer per shop per day. With Paytm checkout, the payment confirmation would create the stamp and mark it verified. Same flow either way.

**Q: Can people fake stamps?**
One stamp per shop per day, an optional location check that never blocks, and the owner marks rewards as given. Verified stamps (V2) close the gap.

**Q: Privacy?**
Consent is per shop, unticked by default, and can be stopped from every message and from the shop card. Shops never see each other's customers. Owners see masked numbers (98•••• ••210). We make no legal compliance claim.

**Q: Will WhatsApp ban the shop?**
Messages go one by one from the owner's own WhatsApp, with caps of 3 a day and 1 per person a week. No bulk sending, no API.

**Q: Is the data in the demo real?**
The shop we create live and the stamps we collect live are real. The sample lane's other shops and older visits are seeded sample data, and every screen showing them says "SAMPLE DATA — not real customers".

## Build

**Q: What's the tech?**
One Next.js app (pages and API together) on Vercel, Supabase Postgres, MapLibre map, Open-Meteo weather, Groq for the AI. WhatsApp via `wa.me` links only.

**Q: What did you build during the hackathon?**
Answer exactly per the event rules (see `docs/DEMO_SCRIPT.md`); don't overstate.

**Q: Does it scale?**
Demo-scale: free hosted Postgres, not load-tested. The design (one stamp event, per-shop data) doesn't change at scale.

## What we want from mentors

- Can hackathon teams get **Paytm Payment Gateway test keys** (for verified stamps)?
- Do **printed business / Soundbox QRs** carry the same `pa` (UPI ID) and `pn` (name) fields as the personal QR we decoded?
- Which merchant category would you **pilot** first?
