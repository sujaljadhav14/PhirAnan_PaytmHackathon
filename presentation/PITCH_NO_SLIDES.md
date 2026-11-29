# Phir Aana — talking pitch (no slides)

Use this when you sit with a mentor and just **talk**, showing the app on a phone or laptop instead of a deck. It's written to be said out loud, in plain words. Don't memorise it word for word: learn the **order** and the **key lines** (in bold), and say the rest in your own way.

**The order:** the issue → who has it → what we built → how it solves the issue → show it → why it's different → what we need from you.

**Have ready:** one phone with the shop owner's **Plan** page open (Sharma Tea Stall, sample lane), and one phone or the laptop with the shop's **join page** or **QR page**. That's all.

---

## The 30-second version (if the mentor says "tell me in short")

"You know the moment a small shop gets **'₹180 received'** on the Soundbox? That's where it ends. The shop doesn't know who paid or if they'll ever come back.

**Phir Aana** is the *what next*. After paying, the customer scans one more QR and collects a stamp, no app. Every morning an AI tells the owner **which three customers to bring back, what to say, and why**, in the customer's language. The owner taps once and WhatsApp opens with the message ready.

It works today, end to end, on the Paytm QR shops already have."

---

## The full talk (about 4–5 minutes)

### 1. The issue (≈ 40 seconds)

"Let me start with the problem.
Think of the chai stall, the bakery, the salon near your house. **One owner, no marketing team, no time.**

When a customer pays, the shop gets the money and a sound. **But the customer is anonymous the moment they walk out.** The owner doesn't know who that was, whether they're a regular, or whether they'll come back.

For a small shop, growth is really just three things: **new customers, repeat customers, and filling the quiet hours.** And today nobody helps them with that. The tools they have show **charts and totals**, or let them **broadcast to everyone**, which feels like spam."

*Pause. Let the mentor nod or react.*

### 2. The point: what we believe (≈ 15 seconds)

"So our point is simple: **the owner doesn't need more data. They need the next step.**
Every morning they should know: **which three customers should I message today, what should I say, and why?** That's the question we answer."

### 3. What we built and how it solves it (≈ 60 seconds)

"We built **Phir Aana**. *Phir aana* means *come again*.

**For the customer:** they pay with the shop's Paytm QR, like always. Next to it is a second small QR, the shop's Phir Aana QR. They scan it, enter their number, pick a language, and can say yes to offers from **this shop only**. **No app to install.** They get a **stamp**, like a loyalty card, and a little **map of the shops on their lane** with a weekly quest.

**For the shop owner:** they set up by scanning **their own Paytm QR**; we read just the shop name and UPI ID. Then they see every stamp **live**. And every morning they tap **'Make today's plan'**. The AI looks at the shop's own data, like who hasn't come in a while, the quiet hours, the weather, and a nearby shop that goes well with theirs, and suggests **up to three messages**, each with the reason, in the customer's language.

The owner taps **'Send on WhatsApp'**, WhatsApp opens with the message ready, and **they press send themselves**. Later a simple scoreboard shows who came back."

### 4. Show it (≈ 90 seconds, on the phone)

*Hand the customer phone to the mentor, or hold it so they can see.*

"Let me show you quickly.

*(Join page.)* This is what a customer sees after paying. Number, language, the yes-to-offers box, which is **unticked** by default. **Get my stamp.** Done: they're a regular now, and they can see their lane map.

*(Owner phone, Plan page.)* This is the owner. **'Make today's plan.'** See this list, *what I checked*: the quiet time is 3 to 5, nine customers agreed to offers, a bakery 143 metres away goes well with tea. And here's the suggestion: **Amit hasn't come in 12 days.** Here's a message in Hindi, the reason, and an English line so the owner understands it.

**Send on WhatsApp**, and it opens in WhatsApp, ready. **The app never sends anything by itself.**"

*If the mentor is curious, let them tap around. Answer, don't rush.*

### 5. Why it's different, and why it's safe (≈ 45 seconds)

"Three things make it different.

**One, it acts.** Not a chart: three names, a reason, a ready message.
**Two, it's a lane, not one shop.** Neighbouring shops can send customers to each other: a chai stall can point people to the bakery next door.
**Three, it's honest and safe.** People only get messages from a shop if they said yes, **at most three a day and once a week per person**, and that's enforced in our code, not just asked of the AI. The AI can't invent offers.

Actually, a real example: in testing, the AI wrote *'one more visit and your chai is free'* to customers who were still **two and four stamps away**. **Our code caught it** and replaced it with a safe message. That's exactly why we keep the rules in code."

### 6. Where we are and what we need (≈ 30 seconds)

"Today it **works end to end** on a real database: setup from the Paytm QR, stamps, the live feed, the lane map, the AI plan, WhatsApp, and the scoreboard.

Right now the stamp is **claimed by scan**. The next step is **one scan instead of two**: pay through Paytm checkout and the stamp becomes **verified** automatically.

So, three questions where you could really help us:
1. Can hackathon teams get **Paytm Payment Gateway test keys**?
2. Do the **printed business or Soundbox QRs** have the same name and UPI ID inside as the personal QR we tested?
3. If you had to pilot this, **which kind of shop would you start with**?"

*Then stop and listen. Write down what they say.*

---

## When the mentor interrupts (they will)

That's good: answer in **one or two sentences**, then go back to where you were ("so, coming back to the plan…"). The most likely interruptions:

| They ask | You say |
|---|---|
| "Why would a customer scan a second QR?" | "They get a stamp toward the shop's reward and a map of shops nearby. Honestly, we haven't measured how many will; that's what a pilot would tell us." |
| "Isn't this just WhatsApp Business?" | "WhatsApp Business gives broadcasts and labels. We decide **who** to message and **why**, across a whole lane, with consent and limits built in." |
| "Is the AI sending messages?" | "No. It suggests; the owner taps send. Nothing goes out by itself." |
| "Is it real AI?" | "Yes, an AI model writes the plan, and our code checks every message after. If the AI is down, simple rules make the plan and it says so." |
| "Do you train a model?" | "No training. It uses the shop's own data each time." |
| "Is the stamp verified?" | "Not yet: it's claimed by scan, one per day. With Paytm checkout it becomes verified; that's our next step." |
| "Is this data real?" | "The shops and stamps we create live are real. The neighbourhood in the demo is sample data, and the app labels it 'SAMPLE DATA' everywhere." |
| "Does it increase sales?" | "We don't claim that. Our scoreboard counts who came back within 7 days of a message, and says it's not proof the message caused it." |

More answers: `QA.md`.

---

## Tips for saying it well

- **Start with the Soundbox moment.** Every Paytm person knows "₹180 received". It's your hook.
- **Talk to one person**, look at them, and slow down on the bold lines.
- **Use the phone, not words,** for anything that's easier to show.
- **Say "sample data"** when you show the seeded lane. Mentors respect honesty.
- **Never say:** "verified" (for scan stamps), "AI increases sales", "the AI sends messages", "our model predicts".
- **End with the questions** and then listen. A mentoring round is a conversation, not a sales pitch.
