# Deploying Be Local Travel on Firebase App Hosting

Plain-English steps. 👤 = you · 🤖 = Claude · 🤝 = together.

**The plan:** the app runs on **Firebase App Hosting** (Next.js on Google Cloud Run),
the database stays on **Neon**, and your **domain + email stay on Web Patrol / DirectAdmin**.
We point one DNS record at the end. Code is already on GitHub (`nititrir-glitch/belocal`).

> Browse-only launch: online payment is off (`NEXT_PUBLIC_COMMERCE_ENABLED=false`).

---

## 1. Create the Firebase project  👤
1. Go to **https://console.firebase.google.com** → **Create a project** (sign in with Google).
2. Name it `belocal` (or anything). You can skip Google Analytics.
3. **Upgrade to the Blaze plan** (Settings → Usage and billing). App Hosting requires it.
   Blaze is pay-as-you-go with a free monthly allowance — a small catalog site typically
   stays within or near free. Needs a credit card.

## 2. Create the App Hosting backend  👤 (with 🤖 guiding)
1. In the Firebase console left menu → **Build → App Hosting** → **Get started**.
2. **Connect GitHub** → authorize → pick repository **`nititrir-glitch/belocal`**, branch **`main`**.
3. Root directory: **`/`** (the repo *is* the app). Region: **asia-southeast1** (Singapore).
4. It will create a backend and start the first rollout. The first build may fail until the
   secrets below exist — that's expected; we set them, then redeploy.

## 3. Add the secrets  👤 (terminal) — values from 🤖
App Hosting reads `apphosting.yaml` (already in the repo). It expects three secrets in
Google Secret Manager. Easiest via the Firebase CLI on your Mac:

```
npm i -g firebase-tools
firebase login
cd /Users/niti/Desktop/claude/web
firebase apphosting:secrets:set DATABASE_URL     # paste the Neon POOLED url when prompted
firebase apphosting:secrets:set DIRECT_URL       # paste the Neon DIRECT url
firebase apphosting:secrets:set AUTH_SECRET      # paste the AUTH_SECRET Claude generated
```
(Claude will give you the exact three values to paste.) When asked, allow it to grant the
backend access to each secret.

> Prefer the console? App Hosting backend → **Secrets** lets you create the same three names.

## 4. Deploy  👤
- Trigger a new rollout: App Hosting → your backend → **Create rollout** (or just push any
  commit to `main`). It builds and deploys automatically.
- When it's green you'll get a URL like `https://belocal--xxxx.web.app` — **send it to Claude**
  to verify before pointing the domain.

## 5. Point your domain (DirectAdmin / Web Patrol)  🤝
- In App Hosting → your backend → **Add custom domain** → `www.belocaltravel.com`.
- Firebase shows the exact DNS records (usually an **A record** and/or a **TXT** to verify).
- In **DirectAdmin → DNS Management**, add those records. **Do NOT touch the `MX` records**
  (those keep your email working). HTTPS is issued automatically.

## 6. Final checks  🤝
- Visit `https://www.belocaltravel.com` — pages, prices, photos load.
- Log into `/admin` (travel.belocal@gmail.com) and change the password.

---

### Notes
- Database stays on Neon — Firebase doesn't change it. Migrations were already applied; future
  schema changes run via `npx prisma migrate deploy` against Neon.
- **Admin photo uploads:** on Cloud Run local disk is temporary, so for now add product photos
  by **pasting an image URL** in admin (works fine). When you want true file uploads, we wire
  Firebase Storage in `src/server/storage.ts` (one file).
- If the build fails on Next.js version support, tell Claude — there's a fallback.
