# Shared Subs — Subscription Tracker

Track premium subscriptions (Spotify, Netflix, Claude, etc.) that you split with
other people: who's on the plan, what they owe, when it renews, and who's paid.

## Stack

- **Next.js 16** (App Router, Turbopack) + **TypeScript** + **Tailwind CSS v4**
- **Prisma 7** ORM on **SQLite** (via `@prisma/adapter-better-sqlite3`) for local dev —
  swap the datasource + adapter for Postgres (Neon/Supabase) in production
- Server Actions for all mutations, no separate API layer beyond a CSV export route
- Cookie session (`jose`-signed JWT) for the single-admin login — no external auth service
- In-app notifications (bell icon) for renewals due soon, overdue payments, price
  changes, and member self-reported payments
- WhatsApp click-to-chat (`wa.me/...`) reminders — no API key required

## Getting started

```bash
npm install
npx prisma migrate dev   # creates prisma/dev.db and applies the schema
npx prisma db seed       # loads 3 sample subscriptions + 5 sample members
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/admin/login`.

The seeded admin password is set in `.env` as `ADMIN_PASSWORD` (defaults to
`changeme123`). Change it there (and change `SESSION_SECRET` to a random string)
before deploying anywhere real.

## Key routes

```
/admin/login                 admin sign-in
/admin                       dashboard — stat cards, upcoming renewals, overdue payments
/admin/subscriptions         subscriptions list + seat maps
/admin/subscriptions/[id]    seats, payment toggles, WhatsApp reminders, cycle history
/admin/members               members list with reliability tags
/admin/members/[id]          a member's subscriptions, payment history, magic link
/admin/payments              every payment across every cycle, filterable, CSV export
/admin/settings              renewal reminder window, default currency

/m/[token]                   a member's own no-login view (magic link)
```

## How billing cycles work

- Each subscription has a `nextBillingDate`. Every time an admin page loads, `ensureFreshBilling()`
  (`src/lib/billing.ts`) rolls over any subscription whose billing date has arrived: it snapshots
  a `BillingCycle` + a `Payment` row per active seat, then advances `nextBillingDate`.
- Editing seats/shares after a cycle exists re-syncs that cycle's unpaid payment amounts —
  or use the **Refresh cycle** button on a subscription's page after a manual price change.
- In-app notifications are deduped so repeated page loads don't spam duplicates.

## Notifications

Real email/SMS sending needs a provider API key the assignment didn't include, so this build
ships:
- **In-app notifications** (the bell) — fully automatic, no setup.
- **WhatsApp reminders** — a click-to-chat button next to every unpaid member that opens
  `wa.me` with a pre-filled message. No API key, no cost.

To add real email later, install a provider SDK (e.g. Resend) and call it from
`src/lib/notifications.ts`.

## Production notes

- `better-sqlite3` is a native module tied to a local file — fine for a single-admin app on
  a VPS or your own machine, but won't work on most serverless platforms (Vercel functions
  don't persist a writable filesystem). For serverless, switch the Prisma datasource/adapter
  to Postgres (`@prisma/adapter-pg` + Neon/Supabase) and re-run `prisma migrate dev`.
- The admin password is a single shared secret via `ADMIN_PASSWORD`. There's no multi-admin
  or password-reset flow — this is intentionally a one-admin tool.
