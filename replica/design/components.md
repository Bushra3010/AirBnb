# Components

All colours come from the roles in `tokens.json` (Tailwind: `bg-bg`, `bg-surface`,
`border-border`, `text-text`, `text-muted`, `bg-accent`, `text-on-accent`).
Icons: Lucide. Font: Manrope (open). Photos: placeholder stock from picsum.photos,
to be replaced with the hosts' own photos.

```
Button
  variants  primary (accent), dark, outline, icon-round
  sizes     md 40px, lg 48px
  states    default, hover, focus-visible (2px accent ring), disabled
  a11y      real <button> or <a>, icon-only buttons carry aria-label
  used on   all

SearchBar
  fields    where (text + city suggestions), check-in, check-out, guests
  behaviour plain GET form to /s, works without JavaScript
  states    idle, focused field, stacked on mobile
  used on   header on every screen

ListingCard
  parts     4:3 photo, badge, heart, area line, title, all-in price, rating
  states    default, hover (photo zoom), saved
  a11y      whole card is one link; heart is a separate button with aria-pressed
  used on   S01, S02, S06

CardRow
  parts     heading, see-all link, prev/next, scroll-snap track
  a11y      track is keyboard scrollable; arrows are buttons
  used on   S01

Filters
  fields    place type, max price per night
  behaviour GET form, keeps where/dates/guests
  used on   S02

MapPanel
  parts     price pins placed by lat/lng (no map tiles yet)
  states    pin default, pin hover
  used on   S02

ReserveCard
  fields    check-in, check-out, guests
  states    no dates, dates set (breakdown), invalid (message), unavailable
  used on   S03

Empty state
  parts     icon, one line, one action
  used on   S02, S05, S06
```
