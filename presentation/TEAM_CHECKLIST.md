# Phir Aana — mentoring round checklist

## Bring
- [ ] Laptop (charged) with the project, `.env` filled in, charger
- [ ] Two phones: one as the **shop owner**, one as the **customer** (a mentor can scan too)
- [ ] Phone hotspot (backup internet: the app needs Supabase and Groq online)

## 30 minutes before
- [ ] Start the app: `npm run dev`, then open `http://localhost:3000/api/health`: it must say `"db":"ok"`
- [ ] `/dev` → paste `DEV_TOKEN` → **Test AI**: it must say "Ready"
- [ ] Sample lane present (`/dev` → **Row counts** shows 8+ shops). If not: **Seed sample lane**
- [ ] Open Sharma Tea Stall's dashboard on the **merchant phone** (from `/dev` after seeding, or the link in `seed-links.local.txt`)
- [ ] On the merchant phone, tap **Make today's plan** once, so a plan is already saved (backup if the network drops)
- [ ] Laptop tab: Sharma Tea Stall's **`/merchant/qr`** (the projector view with the big QR)
- [ ] Open `presentation/index.html` (not `deck_template.html`), press **F**, slide 1

### Phones and the QR (important)
The QR on the screen contains the app's address. Phones can only open it if it isn't `localhost`:
- **Best:** use the Vercel address (deployed app). Everything works, including the camera scan inside the app.
- **Local fallback:** phones on the same Wi-Fi as the laptop. In `.env` set `PUBLIC_BASE_URL=http://<laptop-ip>:3000` (`ipconfig` shows the IP), restart `npm run dev`, and reload the QR page. The phone's normal camera app can then open the join link.

## During the talk
- Follow `SCRIPT.md` (5 minutes; the demo is slide 5)
- Move slides with **→** or the **▶** button; **F** for full screen
- Groq's free tier allows about 8,000 tokens a minute: tap **Make today's plan** only once in the demo

## If something breaks
| Problem | Do this |
|---|---|
| Phone can't open the join link | Show the join page on the laptop instead: open `/j/<shop code>` in a narrow window |
| AI is slow or fails | The plan falls back to rules and says so; or show the saved plan (it loads when you open the Plan page) |
| WhatsApp doesn't open | Tap **Copy message** and show it |
| No internet | Hotspot; if the app is down, show the deck's screenshots (slides 1, 4, 5) and talk through them |

## After the round
- [ ] Write down every mentor question and suggestion (especially about Paytm gateway test keys and business QRs)
