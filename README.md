# Be Local Travel — storefront

Custom Next.js storefront (belocaltravel.com) selling Vietnam travel products (tours,
attractions, transport, things to do) — browsable by **city** and **category**, serving both
B2C travelers and B2B agents, with 2C2P online payments. See the build plan in the repo root
for the full design.

## Stack

- Next.js 16 (App Router) + TypeScript, Tailwind CSS v4
- Prisma ORM. **SQLite for local dev**, Postgres for production (see below)
- Auth.js (NextAuth v5) for B2C / agent / admin roles _(wired in a later phase)_
- 2C2P hosted payment page + webhook _(wired in a later phase)_
- Money stored as integer **VND** (no decimals)

## Getting started

```bash
npm install
cp .env.example .env          # already provided for local dev
npx prisma migrate dev        # create the local SQLite DB
npm run db:seed               # load 2 cities, 4 categories, 8 products, demo users
npm run dev                   # http://localhost:3000
```

### Demo logins (from the seed)

| Role     | Email                  | Password       | Notes                        |
| -------- | ---------------------- | -------------- | ---------------------------- |
| Admin    | admin@example.com      | admin1234      | Manages catalog/agents       |
| Customer | customer@example.com   | customer1234   | B2C traveler                 |
| Agent    | agent@example.com      | agent1234      | B2B, GOLD tier, approved     |

> Login screens land in a later phase; these accounts already exist in the DB.

## Switching to Postgres (production)

1. In `prisma/schema.prisma`, change `datasource db { provider = "postgresql" }`.
2. Set `DATABASE_URL` to your managed Postgres (Neon/Supabase/RDS).
3. `npx prisma migrate dev --name init` to regenerate migrations, then `npm run db:seed`.

Enums are modelled as strings (validated in `src/lib/enums.ts`) so the schema is portable
across both databases with no column changes.

## Project map

- `prisma/schema.prisma` — data model · `prisma/seed.ts` — sample catalog + users
- `src/server/pricing/resolvePrice.ts` — **central** retail-vs-net pricing resolver
- `src/server/catalog.ts` — storefront read queries · `src/server/viewer.ts` — current pricing viewer
- `src/app/(marketing)/` — public pages: home, `/[city]`, `/[city]/[category]`, `/products/[slug]`
- `src/lib/money.ts` — VND formatting · `src/lib/enums.ts` — typed enum values

## What's built / what's next

- ✅ **Phase 0** — catalog: schema, seed, public browse-by-city/category, product pages, SEO
- ✅ **Phase 1** — cart, checkout, 2C2P hosted payment + idempotent webhook, availability
  holds (released on failure), booking confirmation
- ✅ **Phase 3** — admin panel at `/admin`: secure login, product CRUD (options, tier
  pricing, image upload), city & category management, availability generation
- ⬜ **Phase 2** — agent portal (net rates, book-on-account, credit ledger) on top of the
  shared session auth built for admin

### Admin

`/admin` — sign in with a user whose role is `ADMIN` or `STAFF` (seed: `admin@example.com`
/ `admin1234`). Add/edit products (incl. drag-free image upload to `/public/uploads`),
manage cities and categories. Auth is a jose-signed session cookie
(`src/server/auth/session.ts`), reused for B2C/agent logins in Phase 2.

> Image uploads are written to local disk (`/public/uploads`). On serverless hosts swap
> `src/app/api/admin/upload/route.ts` for object storage (S3 / Cloudinary / Vercel Blob).

### Payments (2C2P)

Without sandbox credentials the checkout uses a built-in **mock payment page**
(`/checkout/mock/[orderNo]`) that funnels through the same `settlePayment` as the real
webhook — so the full flow is testable locally. To go live, set `PAYMENT_2C2P_MERCHANT_ID`
and `PAYMENT_2C2P_SECRET_KEY` in `.env`; checkout then redirects to the real 2C2P hosted
page and `POST /api/webhooks/2c2p` becomes the source of truth. Key files:
`src/server/payments/2c2p/client.ts`, `src/server/booking/{createOrder,settle,orderStatus}.ts`,
`src/app/api/webhooks/2c2p/route.ts`.

> ⚠️ Before going live, confirm with 2C2P: VND amount format (integer vs 12.2 decimal),
> currency code (`VND` vs ISO `704`), and the paymentToken API version — see comments in `client.ts`.
