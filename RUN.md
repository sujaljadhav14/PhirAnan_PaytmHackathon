# How to run Phir Aana (Windows, PowerShell)

Everything below is typed in PowerShell inside the project folder:

```powershell
cd D:\Project\Hackthon\PhirAana
```

## 0. If `npm` does nothing (important on this laptop)

On this laptop there is an **empty file called `npm` in `C:\Windows\System32`**. PowerShell runs that empty file instead of the real npm, so `npm run dev` returns to the prompt with no output at all.

Check: `Get-Command npm` shows `C:\Windows\system32\npm` with version `0.0.0.0`.

**Quick workaround (no admin needed):** type `npm.cmd` instead of `npm` in every command, for example `npm.cmd run dev`.

**Permanent fix (once):** open PowerShell **as Administrator** and delete the empty file (it is 0 bytes; the real npm lives in `C:\Program Files\nodejs`):

```powershell
Remove-Item C:\Windows\System32\npm
```

After that, plain `npm` works everywhere. **Done on this laptop on 29 Nov 2026** (`npm -v` now prints 11.6.2), so `npm` and `npm.cmd` both work here. The commands below use `npm.cmd` so they also work on a machine that still has the problem.

## 1. First time only

1. Install packages:

   ```powershell
   npm.cmd install
   ```

2. Create `.env` (never commit it) and fill in three values from Supabase → **Connect** (see `docs/DEPLOY.md`):

   ```powershell
   Copy-Item .env.example .env
   ```

   - `DATABASE_URL` = **Transaction pooler** string (port **6543**), with your database password
   - `DATABASE_URL_SESSION` = **Session pooler** string (port **5432**), with your database password
   - `DEV_TOKEN` = any long random string you make up

   Optional, for the AI modes: `AGENT_MODE`, `LLM_PROVIDER`, `LLM_MODEL`, `LLM_API_KEY` (without them the plan uses simple rules and says so).

3. Create the tables and the sample lane (both use `DATABASE_URL_SESSION`):

   ```powershell
   npm.cmd run db:migrate
   ```

   ```powershell
   npm.cmd run db:seed > seed-links.local.txt
   ```

   The second command writes each sample shop's code and its dashboard link into `seed-links.local.txt` (git-ignored: the links contain login tokens).

   The tables already exist on the current Supabase project, and the sample lane is already seeded, so on this laptop you can skip step 3.

## 2. Every time: start the app

```powershell
npm.cmd run dev
```

Wait for `✓ Ready`. Then open **http://localhost:3000**.

The first time you open each page or API it takes a few seconds (dev mode compiles it). After that it is fast. Stop the server with **Ctrl + C**.

## 3. What to open

| URL | What it is |
|---|---|
| http://localhost:3000 | Landing page |
| http://localhost:3000/api/health | Should show `"db":"ok"` |
| http://localhost:3000/dev | Dev tools: paste your `DEV_TOKEN`, then Health, Row counts, Seed sample lane (lists every sample shop with "Join page" and "Open dashboard" links), Remove sample data, agent mode picker |
| http://localhost:3000/merchant/new | Create a shop (scan your Paytm QR, upload a photo of it, or type the details) |
| http://localhost:3000/merchant | Your shop's dashboard (needs a shop on this browser) |
| http://localhost:3000/merchant/plan | Today's plan from the growth agent |
| http://localhost:3000/merchant/qr | Join QR poster; on a laptop screen it is the projector view |
| http://localhost:3000/merchant/settings | My shop: edit name, reward, WhatsApp number |
| http://localhost:3000/j/SHOPCODE | Customer join page for a shop (code from `/dev` or `seed-links.local.txt`) |
| http://localhost:3000/lane | Customer's lane passport (after a first stamp) |

**Open a sample shop's dashboard:** go to `/dev`, paste your `DEV_TOKEN`, press **Seed sample lane**, then click **Open dashboard** next to Sharma Tea Stall. (Seeding again replaces the sample lane and gives new shop codes.)

## 4. Checks

```powershell
npm.cmd test
```

```powershell
npm.cmd run lint
```

```powershell
npm.cmd run build
```

Expected: 33 tests pass, no lint warnings, build succeeds. Stop the dev server before `build` (both use the `.next` folder).

## 5. Phones

A phone camera only works on **HTTPS** (or `localhost` on the same device). On the same Wi-Fi a phone can open `http://<laptop-IP>:3000` (the IP is printed as "Network" when the server starts) to try the screens, but **scanning a QR with the camera needs the Vercel HTTPS address** (`docs/DEPLOY.md`). "Upload a photo of the QR" and "Type details instead" work without the camera.

## 6. If something goes wrong

| What you see | What to do |
|---|---|
| `npm run dev` prints nothing | See step 0: use `npm.cmd`, or delete the empty `C:\Windows\System32\npm` |
| `Port 3000 is in use, trying 3001` | Another server is still running. Close the other terminal, or stop it: `Get-NetTCPConnection -LocalPort 3000` shows the `OwningProcess`; then `Stop-Process -Id <that number>` |
| `/api/health` says `"db":"not_configured"` | `.env` is missing `DATABASE_URL`, or was not saved. Save it and restart `npm.cmd run dev` |
| `/api/health` says `"db":"error"` or pages hang | Supabase project paused (Free projects pause after a week idle: resume it in the Supabase dashboard), or no internet. Restart the dev server after fixing |
| A page shows "This is taking too long" | Slow network to the database (Singapore). Press "Try again" |
| "This shop link has expired" on `/merchant` | The browser has an old shop login (for example after re-seeding). Open the shop's link from `/dev` again |
| Plan says "Simple rules (no AI)" | Normal without an AI key. Add the `LLM_*` lines to `.env` and restart |
| Page looks broken after `npm.cmd run build` while dev was running | Stop the dev server, delete the `.next` folder (`Remove-Item -Recurse -Force .next`), start `npm.cmd run dev` again |
