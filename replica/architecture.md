# Architecture: Sarai (working name)

## Stack

| layer | choice | why |
| --- | --- | --- |
| web app | Next.js 16 (App Router) + TypeScript | server-rendered listing and search pages, good SEO |
| styling | Tailwind 4, tokens in `app/globals.css` | roles from `replica/design/tokens.json` |
| icons | Lucide (ISC licence) | open set, none of the original's icons |
| database | Postgres (Neon or Supabase) — not wired yet | relational data, exclusion constraint for bookings |
| auth | Auth.js or Supabase Auth — not wired yet | `/replica-backend` |
| payments | Stripe Checkout — not wired yet | `/replica-backend` |
| hosting | Vercel | zero-config for Next.js |

Today the data layer is fake: seed listings in `lib/data.ts`, wishlists and
bookings in the browser (`lib/store.ts`). Screens only call those two modules,
so the real backend replaces them without touching screen code.

## Schema

See `schema.sql`. 6 tables: users, hosts, listings, reviews, bookings, wishlist_items.
Access rule: one authorisation check per query in the data layer (bookings and
wishlist rows only by their `user_id`; listings public read, host write).

## Routes

| method path | what it does | who | flow |
| --- | --- | --- | --- |
| GET `/` | rows of homes by city | anyone | F01 |
| GET `/s?where&in&out&guests&type&max` | filtered results + map panel | anyone | F01, F03 |
| GET `/rooms/[id]` | listing detail, reserve card | anyone | F01 |
| GET `/book/[id]?in&out&guests` | review and confirm | guest | F01 |
| action createBooking | writes a booking, rejects overlaps | guest | F01 |
| action cancelBooking | sets status cancelled | owner of booking | F01 |
| GET `/trips` | the guest's bookings | guest | F01 |
| action toggleWishlist | save / un-save | guest | F02 |
| GET `/wishlists` | saved homes | guest | F02 |

Later: Stripe webhook in (`checkout.session.completed`, idempotent on event id),
confirmation email job.

## The parts that bite

- Double booking: solved in the database with an exclusion constraint on
  (listing_id, daterange), not in the UI. The browser demo only checks its own bookings.
- Dates: stays are calendar dates in the listing's time zone, stored as `date`, never timestamps.
- Money: integer paise plus currency; totals computed on the server, never trusted from the client.
- Search: city + filters is plain SQL; map-bounds search needs PostGIS or a lat/lng index.
- Photos: user uploads need storage, size limits and moderation.

## Build order

1. Vertical slice: S01 → S02 → S03 → S04 → S05 on seed data (done in this pass)
2. Must-haves: wishlist S06, all-in price
3. Should-haves: filters, map panel, reviews, cancel, mobile
4. `/replica-backend`: auth (S07), Postgres, Stripe
