# The Ledger

A wedding budget tracker that reads like a beautifully kept accounting ledger — calm, precise, and a little ceremonial.

## Stack

- **Next.js 14** (App Router) + React + TypeScript
- **Tailwind CSS** with custom design tokens (ink navy, paper ivory, gold leaf)
- **MongoDB** + Mongoose
- **NextAuth.js** (email/password credentials; structured for Google OAuth in v2)
- **Resend** for password-reset email
- **Upstash Redis** for auth rate limits (shared across Vercel instances)
- **Stripe** Checkout for a one-time Pro unlock (`/api/checkout` + `/api/webhooks/stripe`)

## Getting started

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- [Upstash Redis](https://upstash.com) (free tier) for auth rate limits in production

### Setup

1. Clone and install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Set `MONGODB_URI` and generate a `NEXTAUTH_SECRET`:

```bash
openssl rand -base64 32
```

4. (Optional, needed for “Forgot password”) set `RESEND_API_KEY`. Without it, reset emails are not sent. `RESEND_FROM` defaults to Resend’s test sender (`beth.t@example.com`); use a verified domain in production.

5. (Required in production) create a free [Upstash Redis](https://upstash.com) database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Auth rate limits (signup, login, password reset) use this so they hold across Vercel serverless instances. Local `npm test` and `npm run dev` still run without it.

6. Seed demo data (optional):

```bash
npm run seed
```

Demo login: `demo@theledger.app` / `demo12345`

7. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Data model

| Collection | Key fields |
|---|---|
| **User** | email, passwordHash, name, plan (`free` \| `pro`), numberFormat (`indian` \| `international`) |
| **Budget** | userId, title, totalBudget, currency (default `INR`), weddingDate, guestCount, shareToken |
| **Category** | budgetId, name, allocatedAmount, sortOrder |
| **Vendor** | budgetId, categoryId, name, quotedAmount, depositPaid, balanceDue, dueDate, status |
Default categories created on budget setup: Venue, Catering, Photography, Attire, Flowers, Music, Stationery, Misc.

## Features (v1)

- Sign up / sign in / sign out with protected routes
- Forgot password (emailed one-hour token via Resend)
- Rate limits via Upstash Redis: signup/login/reset-password 5 per 15 minutes per IP; forgot-password 3 per hour per IP
- Account settings (`/settings`): Indian/international number format, JSON data export, cascade account delete
- Free plan: exactly 1 budget (enforced in the API). Pro lifts the cap.
- Budget onboarding (title, total, date, guest count) — amounts default to INR
- Category CRUD with allocated amounts
- Vendor CRUD with quoted/deposit/balance/due date/status
- Ledger dashboard with running total, category tabs, and vendor rows (lakh/crore grouping by default)
- "Coming due" panel (next 30 days, overdue flagged)
- Shareable read-only partner link (`/share/[token]`)
- Session-scoped demo (`/demo`) — try a seeded Indian wedding ledger without signing up
- **Learning guide** (`/guide`) — 7 lessons + interactive first-time tour

## v2 hooks (not built)

- Stripe paid tier (Checkout wired; plan field is `free` \| `pro`)
- Per-guest cost calculator
- CSV/PDF export (JSON account export is in v1)
- Additional currencies (formatter already takes a currency code; INR grouping is implemented)
- Vendor contract uploads
- Google OAuth provider slot in `src/lib/auth.ts`

## Deployment

Target: **Vercel** + **MongoDB Atlas**

1. Push to GitHub and import in Vercel
2. Set environment variables in Vercel project settings, including `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`
3. Set `NEXTAUTH_URL` to your production URL

## Design tokens

| Token | Value | Use |
|---|---|---|
| ink | `#1B2A41` | Headers, ledger lines |
| paper | `#FAF6EF` | Background |
| gold | `#725B38` | Accent, running totals (WCAG AA on paper) |
| charcoal | `#2B2B2B` | Body text |
| rose | `#6C5A58` | Due soon / overdue accent |
| sage | `#525C53` | Paid status |

Fonts: Fraunces (display), Inter (UI), IBM Plex Mono (numbers).
