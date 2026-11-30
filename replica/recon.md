# Recon map: Airbnb (web, airbnb.co.in)

Scope: the guest core loop — browse homes, search, listing detail, reserve, trips, wishlists
For: the user's own rebranded stays marketplace (working name "Sarai")
Date: 2026-11-30

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | marketing / home page | https://www.airbnb.co.in/ | logged-out, read in browser |
| 2 | public search results | https://www.airbnb.co.in/s/Goa/homes | logged-out |
| 3 | help centre | https://www.airbnb.co.in/help | not read yet; read before building host tools, cancellations |

Not used: any account, any source code, any private API. Airbnb's terms restrict
using the service to build a competing product, so this map is from public,
logged-out pages only.

## Core loop

A guest finds a home for their dates and reserves it.

## Screens

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | Home | `/` | browse homes by city | header, search bar (where / when / who), top tabs, city rows of listing cards with carousel arrows, "prices include all fees" pill | filled, loading (blank shell) |
| S02 | Search results | `/s/{place}/homes` | compare homes for a place | compact search pill, Filters button, result count, card list, map with zoom, wishlist heart | filled, one-time fees notice modal |
| S03 | Listing detail | `/rooms/{id}` | decide and start booking | photo grid, title, host row, highlights, description, amenities, reviews, sticky reserve card (dates, guests, total) | inferred from public pattern; not captured |
| S04 | Confirm and pay | from Reserve | review trip and pay | trip summary, price breakdown, payment form | inferred; behind login on the original |
| S05 | Trips | account menu | see upcoming and past stays | trip cards | inferred; behind login |
| S06 | Wishlists | account menu / heart | saved homes | card grid | inferred; behind login |
| S07 | Log in / sign up | account menu | identify the guest | modal | not opened |

## Flows

```
F01 Guest reserves a home
    S01 -> S02 -> S03 -> S04 -> S05
    happy path clicks: about 8 (where, dates x2, search, card, reserve, confirm)
    edge: dates unavailable, guests over capacity, checkout before checkin, no results

F02 Guest saves a home for later
    S01/S02/S03 heart -> S06
    happy path clicks: 1
    edge: un-save, empty wishlist

F03 Guest narrows results
    S02 -> Filters -> S02
    edge: filters leave zero results
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | primary, dark, outline, icon-round | default, hover, focus, disabled | all |
| Search bar | expanded (3 fields), compact pill | idle, field focused | S01, S02 |
| Listing card | row (carousel), grid | default, hover, saved | S01, S02, S06 |
| Badge | "guest favourite" style pill | — | cards, S03 |
| Carousel row | with prev/next | start, middle, end | S01 |
| Guest stepper | adults, children | min, max | S01, S03 |
| Filters panel | price range, place type, bedrooms | open, applied | S02 |
| Map panel | price pins | pin default, pin active | S02 |
| Reserve card | sticky | no dates, dates set, invalid | S03 |
| Modal | notice, login | open, closed | S02, S07 |

## Inferred data model

```
Listing   id, title, type (flat | home | villa | room), city, area, lat, lng,
          price_per_night, rating, review_count, guest_favourite, max_guests,
          bedrooms, beds, baths, amenities[], photos[], host_id, description
          evidence: S01 cards, S02 cards        confidence: high

Host      id, name, since, superhost            evidence: S03 pattern   confidence: medium
Review    id, listing_id, author, rating, body, date                    confidence: medium
Booking   id, listing_id, user_id, check_in, check_out, guests, total, status
          evidence: S03 reserve card, S04       confidence: medium
Wishlist  user_id, listing_id                   evidence: heart on cards confidence: high
User      id, name, email                                               confidence: guess
```

Relationships: Host 1-n Listing, Listing 1-n Review, Listing 1-n Booking,
User 1-n Booking, User n-n Listing (wishlist).

## Feature matrix

See `features.csv`. Must: 12, should: 6, could: 3, skip: 3.

## Out of scope (cannot or should not be cloned)

- The marketplace itself: hosts, listings, reviews and photos belong to Airbnb and its users
- Name, logo, icons, illustrations, typeface (Cereal), copy
- Experiences and Services catalogues (partner supply)
- Payments, payouts, tax handling and host insurance programmes (regulated; needs own providers)

## Size

Screens 7, flows 3, entities 6. Hard parts: availability and double-booking,
payments and payouts, map search. Size: M for a real product; the UI slice on
seed data is S.
