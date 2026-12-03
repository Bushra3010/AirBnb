# Build log

| ID | date | status | notes |
| --- | --- | --- | --- |
| shell | 2026-11-30 | done | header, search form, footer, tokens, seed data (48 listings, 6 cities) |
| S01 Home | 2026-11-30 | done | city rows with arrows, type chips |
| S02 Search | 2026-11-30 | partial | filters and empty state done; map is price pins on a grid, no real map tiles |
| S03 Listing | 2026-11-30 | partial | no full-screen photo viewer, no share |
| S04 Confirm | 2026-11-30 | partial | demo only: no payment, no login |
| S05 Trips | 2026-11-30 | done | list, cancel, empty state |
| S06 Saved | 2026-11-30 | done | one list, not multiple named wishlists |
| S07 Log in | — | not built | needs /replica-backend |

Known gaps
- Data layer is fake: listings are seed data, bookings and saved places live in one browser's localStorage.
- Photos are random placeholders from picsum.photos and do not show the places described.
- Availability only checks the visitor's own bookings.
- Tailwind is pinned to 4.1 with a magic-string override because this machine runs Node 20.18; upgrade Node to 22+ and drop both.
- Checked by hand at 375px and desktop width; no automated tests, no keyboard-only pass, no reference-vs-clone screenshots saved.

## 2026-12-04: Supabase backend

| ID | status | notes |
| --- | --- | --- |
| S07 Log in | done | email + password, confirmation link, log out |
| data layer | done | listings, reviews, bookings, saved places in Supabase; localStorage store removed |
| S04 Confirm | partial | booking written by `create_booking()` in the database; still no payment |

Harder than expected: the Supabase CLI sign-in had expired, so the schema and seed were applied through the dashboard SQL editor.

## 2026-12-04 — redesign closer to the reference layout

- Layout now follows the reference's patterns: category tabs in the header, pill search bar with a round search button, an account menu, a "Destinations for you" row, dense scrolling rows of square photo cards, a listing page with a 1+4 photo grid and a bordered reserve card, a phone tab bar and a phone reserve bar.
- Kept Sarai's own name, archway logo, Inter font, rose colour and wording ("Loved by guests"), so nothing of the original brand is copied.
- Sample photos: real home photos from Unsplash (free licence), assigned in `supabase/photos.sql`, applied to the live database and appended to `seed.sql`.
- Contrast checked: input border darkened to #8a8a8a (3.45:1); text, accent and button gradient pass 4.5:1.
