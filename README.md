# EcoFeed — Live Dashboard

A small Next.js app that reads live data from the EcoFeed **Supabase** database and
displays it — surplus listings, partner NGOs, and impact totals. Built to be
deployed on **Vercel** (the stack chosen in the feasibility study).

Group 13 · ISL 343E — Management Information Systems

---

## What you need first

1. A free **Supabase** account → https://supabase.com
2. A free **Vercel** account → https://vercel.com
3. A **GitHub** account (to push this code so Vercel can deploy it)

---

## Step 1 — Create the database in Supabase

1. In Supabase, click **New project**. Pick a name, a strong DB password, and a
   region near Istanbul (e.g. Frankfurt). Wait ~2 minutes for it to provision.
2. Open **SQL Editor → New query**.
3. Run the three SQL files **in this order** (paste each, press Run):
   1. `sql/ecofeed_schema.sql` — creates all 16 tables (14 entities + 2 superclasses).
   2. `sql/seed_sample_data.sql` — inserts demo rows so the dashboard isn't empty.
   3. `sql/enable_public_read.sql` — lets the dashboard read data (read-only) via
      the public key. Without this, Supabase blocks/ warns on public access.

> You can re-run `ecofeed_schema.sql` any time — it drops and recreates cleanly.

## Step 2 — Get your keys

In Supabase: **Connect** button (top bar) — or **Settings → API**. Copy:

- **Project URL** → looks like `https://abcd1234.supabase.co`
- **anon / publishable key** → a long public string (safe to expose in the browser)

> Supabase is renaming `anon` → `publishable` through 2026. Either key works here —
> both are public, client-side keys. Paste whichever you see.

## Step 3 — Run it locally (optional, to test before deploying)

```bash
npm install
cp .env.local.example .env.local      # then edit .env.local with your two values
npm run dev                            # open http://localhost:3000
```

If the keys are correct you'll see the demo data. If you skip the keys, the page
loads with a friendly "add your Supabase keys" message instead of crashing.

## Step 4 — Deploy to Vercel

1. Push this folder to a **new GitHub repository**.
2. In Vercel: **Add New → Project → Import** your GitHub repo. Vercel auto-detects
   Next.js — no settings to change.
3. Before the first deploy, open **Environment Variables** and add the same two:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Click **Deploy**. In ~1 minute you get a public URL like
   `https://ecofeed-dashboard.vercel.app` — that's your live, shareable dashboard.

> If you add/change env vars after deploying, hit **Redeploy** for them to take effect.

---

## Project structure

```
app/
  layout.tsx        fonts + metadata
  page.tsx          the dashboard (reads Supabase, renders cards)
  globals.css       all styling (EcoFeed green theme, hand-written CSS)
lib/
  supabaseClient.ts creates the Supabase client from env vars
sql/
  ecofeed_schema.sql        the database schema (run 1st)
  seed_sample_data.sql      demo rows (run 2nd)
  enable_public_read.sql    public read-only access (run 3rd)
.env.local.example          template for your keys
```

## Notes for the report

- The dashboard uses **client-side fetching** with `@supabase/supabase-js` — the
  simplest, most robust setup for a read-only view.
- **Security:** `enable_public_read.sql` turns on Row Level Security and grants
  the public role **SELECT only**. The dashboard can read; nobody can write,
  update, or delete through the public API.
- The four banner numbers (meals, CO₂, food diverted, NGOs) are computed live
  from the `impact_record` and `ngo` tables — they are not hard-coded.
