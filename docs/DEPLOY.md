# Deploy: Supabase + Vercel

About 20–30 minutes, once. You do steps 1–3 in the browser; Claude Code does the rest. Button names may differ slightly from what is written here: if you cannot find something, search the dashboard for the quoted words. Free plans are enough for the demo (limits at the bottom).

## 1. Supabase (the database)

1. supabase.com → sign up → **New project**. Name it `phiraana`. Set a strong database password and **save it somewhere**. Choose the region nearest to Mumbai that is offered, and remember which one you chose.
2. Wait until the project finishes creating. Click **Connect** (top bar) and copy two connection strings:
   - **Transaction pooler** (port **6543**) → this is `DATABASE_URL`
   - **Session pooler** (port **5432**) → this is `DATABASE_URL_SESSION`
   Replace `[YOUR-PASSWORD]` in each with your database password.
   Do **not** use the "Direct connection" string: it is IPv6-only unless Supabase's IPv4 add-on is bought, and it fails on many networks.
3. On your laptop copy `.env.example` to `.env` and paste both strings. Add a long random `DEV_TOKEN`. Never commit `.env`.

## 2. GitHub

Create a **private** repo (for example `phiraana`). Claude Code runs `git init` and commits; you add the remote and push (GitHub shows the two commands after you create the repo).

## 3. Vercel

1. vercel.com → sign up with GitHub → **Add New → Project** → import the repo. The framework is detected as Next.js.
2. **Settings → Environment Variables**, add:
   - `DATABASE_URL` (the transaction pooler string)
   - `ENV` = `prod`
   - `DEV_TOKEN` (same value as in your `.env`)
   - `AGENT_MODE`, `LLM_PROVIDER`, `LLM_MODEL`, `LLM_API_KEY` (mark as sensitive), `LLM_BASE_URL` if needed
   - `PUBLIC_BASE_URL` (add after the first deploy, see next step)
   Do **not** add `DATABASE_URL_SESSION` on Vercel; it is only used on your laptop.
3. Deploy. Copy the URL (`https://<project>.vercel.app`), set `PUBLIC_BASE_URL` to it, and redeploy. Join QR codes are drawn from this value, so create shops and print posters only after it is set.
4. **Settings → Functions**: set the function region close to your Supabase region. The default is Washington D.C. (`iad1`) [Vercel docs]; a database in Mumbai with functions in the US makes every request slower. Check that a Mumbai region is offered.

## 4. Tables and sample data (Claude Code runs these on your laptop)

```powershell
npm run db:migrate  # uses DATABASE_URL_SESSION; applies drizzle/*.sql (db:push also works but asks questions)
npm run db:seed     # sample lane, flagged is_sample (or use the /dev page with DEV_TOKEN)
```

## 5. Check

- `https://<url>/api/health` returns `status: ok`, `db: ok` and `data_mode`.
- Open the URL on your phone. `/merchant/new` can open the camera (HTTPS is what makes this work).
- Every push to `main` redeploys automatically. Other branches get preview URLs.

## Free-plan limits to keep in mind [sourced 2026-11-28]

- **Supabase Free:** 2 active projects, 500 MB database, 5 GB egress per month, 50,000 monthly active users, 1 GB file storage. **Projects are paused after 1 week of inactivity**: if the site fails after a quiet week, resume the project in the dashboard. Pro starts at $25/month and is not needed for the demo. ([pricing](https://supabase.com/pricing.md))
- **Vercel Hobby:** free; function duration up to 300 s with Fluid compute (enough for the agent; set `maxDuration` on the agent route); 100 deployments per day; 1,000,000 function invocations per month. The Hobby plan's terms about non-commercial use were not on the page we read: check them if this becomes a product. ([functions](https://vercel.com/docs/functions/limits), [Hobby plan](https://vercel.com/docs/plans/hobby))
- **LLM cost:** `docs/RESEARCH.md` section B.

## If something goes wrong

- *"prepared statement already exists"* or odd query errors → prepared statements are on; the app must use `prepare: false` with the transaction pooler.
- *Connection timeout / network unreachable on your laptop* → you used the Direct connection string; use the session pooler.
- *Camera will not open on the phone* → the page is on `http://`, not `https://`.
- *QR codes point to localhost* → `PUBLIC_BASE_URL` is not set on Vercel; set it, redeploy, and open the QR page again.
- *Supabase sign-up or region is a problem* → any hosted Postgres works with the same code; only the two connection strings change.
