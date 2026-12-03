# Backend: Supabase

Project: **sarai** (`emycoyjliefgxdewbupz`), Pro organization, Micro compute, South Asia (Mumbai).
Dashboard: https://supabase.com/dashboard/project/emycoyjliefgxdewbupz

## What is wired

| part | where | notes |
| --- | --- | --- |
| Schema | `supabase/migrations/20261204000000_init.sql` | applied 2026-12-04 through the SQL editor |
| Sample data | `supabase/seed.sql` (from `scripts/gen-seed.ts`) | 48 listings, 192 reviews; safe to re-run |
| Clients | `lib/supabase/server.ts`, `proxy.ts` | cookie sessions via `@supabase/ssr`; proxy refreshes sessions and guards /trips, /wishlists, /book |
| Data layer | `lib/listings.ts` | the only module screens read from |
| Writes | `app/actions.ts` | server actions, input checked with zod |
| Auth | `/login`, `/auth/confirm` | email + password, email confirmation, log out |

## Access rules

- `listings`, `reviews`: anyone can read (published listings only).
- `bookings`: a signed-in user reads only their own rows. No direct insert or update:
  `create_booking()` prices the stay in the database and `cancel_booking()` only touches the caller's rows.
- `wishlist_items`: a user reads, adds and removes only their own rows.
- `booked_ranges()` exposes taken dates for a listing, never who booked them.
- Double booking is blocked by an exclusion constraint on (listing, date range).

Checked: signed-out requests can read listings and are refused on `bookings` and `create_booking`.
Checked signed in (2026-12-04, browser): save a place, book (database total matched the checkout page),
an overlapping booking refused, taken dates shown on the listing, cancel frees the dates, log out locks /trips again.
Not yet checked: a second signed-in user getting nothing back from the first user's trips and saved places.

## Auth settings (dashboard)

- Site URL `http://localhost:3000`; redirect URLs `http://localhost:3000/**`, `http://localhost:3001/**`.
  Add the production domain before deploying.
- Email: Supabase's built-in sender, which is rate limited and meant for testing. Before real users,
  connect your own SMTP (Resend or Postmark) under Authentication > Emails.

## Env

`.env.local` (not in git): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
The secret key and database password are not stored in this project.

## Changing the schema

Add a new file in `supabase/migrations/` and run it in the SQL editor (or link the CLI:
`npx supabase link --project-ref emycoyjliefgxdewbupz` then `npx supabase db push`).

## Not done

- Payments (Stripe Checkout) — confirming holds the dates; no money is taken.
- Own email sender, password reset, account deletion, OAuth (Google).
- Rate limits beyond Supabase's defaults.

## Security checklist

- [x] secrets only in env vars, `.env*.local` in `.gitignore`, only the publishable key reaches the browser
- [x] input validated on the server (zod) on every action
- [x] row level security on every table
- [ ] tested with a second user
- [ ] rate limits on sign up and log in beyond Supabase defaults
- [ ] webhooks verify signatures (no webhooks yet)
- [x] no user data in URLs (only listing ids, dates and a booking id)
- [x] `npm audit` clean (0 vulnerabilities, 2026-12-04)
- [ ] privacy policy listing Supabase (and Stripe, email provider when added)
