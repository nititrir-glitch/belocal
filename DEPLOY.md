# Deploying Be Local Travel to belocaltravel.com

Plain-English, step-by-step. 👤 = you do it · 🤖 = Claude does it · 🤝 = together.

**The plan:** the website app runs on **Vercel**, the database on **Neon** (Postgres),
uploaded photos on **Vercel Blob**. Your **domain + email stay on Web Patrol / DirectAdmin** —
we only change one DNS record so `belocaltravel.com` shows the new site.

> **Launching browse-only:** online payment (2C2P) is OFF for now. The site is a
> browsable catalog; customers book via your hotline/email and a "Book this experience"
> button that goes to the Contact page. Turning on cart + online payment later is just
> setting `NEXT_PUBLIC_COMMERCE_ENABLED=true` and adding your 2C2P keys — no rebuild.

```
Visitor → belocaltravel.com → (DNS at DirectAdmin) → Vercel app → Neon DB + Blob images + 2C2P
                                   email stays on Web Patrol
```

---

## 1. Create accounts  👤
Sign up (free). Tip: click **"Continue with GitHub"** on each to also create GitHub at once.
- [ ] **GitHub** — https://github.com
- [ ] **Vercel** — https://vercel.com
- [ ] **Neon** — https://neon.tech

## 2. Create the database (Neon)  👤 → then 🤖
1. In Neon: **New Project**, name it `belocal`, region **Singapore** (closest to Vietnam).
2. Copy the **connection string** (looks like `postgresql://...@...neon.tech/...?sslmode=require`).
3. Send it to Claude. 🤖 will then, from your machine:
   - switch the app from local SQLite to your Neon Postgres,
   - create the tables and load your current cities/categories/products (seed),
   - commit the change.

## 3. Image storage token (Vercel Blob)  👤
1. In Vercel: **Storage → Create → Blob**.
2. Copy the **`BLOB_READ_WRITE_TOKEN`**. (You'll paste it into Vercel env vars in step 5.)
   - Until this is set, uploads fall back to local disk — fine for testing, but set it before launch.

## 4. Put the code on GitHub  🤝
🤖 prepares the repo; 👤 creates an empty GitHub repo named `belocal` and confirms. Then 🤖 pushes.
*(No prior git knowledge needed — Claude runs the commands.)*

## 5. Deploy to Vercel  👤 (with 🤖 guiding)
1. Vercel → **Add New → Project → Import** your `belocal` GitHub repo.
2. **Root Directory:** leave as the **default** (this repo *is* the app).
3. **Environment Variables** — add each row from `.env.production.example`:
   | Name | Value |
   |------|-------|
   | `DATABASE_URL` | your Neon **pooled** string (host has `-pooler`) |
   | `DIRECT_URL` | your Neon **direct** string (same, without `-pooler`) |
   | `AUTH_SECRET` | a long random string (`openssl rand -base64 32`) |
   | `AUTH_TRUST_HOST` | `true` |
   | `NEXT_PUBLIC_APP_URL` | `https://www.belocaltravel.com` |
   | `BLOB_READ_WRITE_TOKEN` | from step 3 |
   | `NEXT_PUBLIC_COMMERCE_ENABLED` | `false` (browse-only for launch) |

   *(2C2P payment keys are not needed yet — add them later when you turn on online booking.)*
4. **Deploy.** Vercel builds, runs DB migrations automatically, and gives you a temporary URL
   like `belocal.vercel.app`. Open it — the site should work there first.

## 6. Point your domain (DirectAdmin / Web Patrol)  👤
In Vercel: **Project → Settings → Domains → Add** `www.belocaltravel.com` and `belocaltravel.com`.
Vercel shows the exact DNS records. Then in **DirectAdmin → DNS Management** for belocaltravel.com:
- [ ] Add/Update **A record** for `@` → the IP Vercel shows (typically `76.76.21.21`)
- [ ] Add/Update **CNAME** for `www` → `cname.vercel-dns.com`
- [ ] **Do NOT touch the `MX` records** — those keep your email working.

DNS can take 5 min–a few hours to update. Vercel auto-issues HTTPS once it sees the records.

## 7. Turn on online payments later (2C2P)  🤝 — *optional, when you're ready*
Skip for launch. When you want online card payments:
- [ ] Set `NEXT_PUBLIC_COMMERCE_ENABLED=true` and add the 4 `PAYMENT_2C2P_*` vars (live keys).
- [ ] In your **2C2P merchant dashboard**, whitelist the webhook URL:
      `https://www.belocaltravel.com/api/webhooks/2c2p`
- [ ] Confirm with 2C2P: **VND** amount format (integer vs 12.2 decimal) and currency code.
- [ ] Do one small **test booking** end-to-end with a real card, then refund it.

## 8. Final checks  🤝
- [ ] Visit `https://www.belocaltravel.com` — pages, prices, photos load.
- [ ] Log into `/admin`, create a test product, see it live, delete it.
- [ ] **Change the admin password** from the seed default, and create your own admin user.
- [ ] (Recommended) change the DirectAdmin password you shared earlier.

---

### Updating the site later
Two ways to make changes after launch:
1. **Content (products, prices, photos):** just use **/admin** — changes are instant.
2. **Code/features:** Claude edits the code and pushes to GitHub; Vercel auto-deploys.

### Notes
- The Git repo is the app itself (the `web/` folder) — Vercel Root Directory stays default.
- Database migrations run automatically on each deploy (`vercel-build` script).
- Image storage swaps to S3/Cloudinary later by editing only `src/server/storage.ts`.
