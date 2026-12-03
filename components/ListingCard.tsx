import Link from "next/link";
import { Star } from "lucide-react";
import type { Listing } from "@/lib/data";
import { money, quote } from "@/lib/format";
import HeartButton from "./HeartButton";

// compact: the small card in home rows. Otherwise the fuller card used in grids.
export default function ListingCard({
  listing,
  nights = 0,
  query = "",
  saved = false,
  compact = false,
}: {
  listing: Listing;
  nights?: number;
  query?: string;
  saved?: boolean;
  compact?: boolean;
}) {
  const price = nights ? `${money(quote(listing, nights).total)} for ${nights} ${nights === 1 ? "night" : "nights"}` : `${money(listing.pricePerNight)} night`;
  const rating = (
    <span className="inline-flex items-center gap-1">
      <Star aria-hidden className="size-3 fill-text" />
      {listing.reviewCount > 0 ? (
        <>
          <span className="sr-only">Rated</span>
          {listing.rating.toFixed(2)}
        </>
      ) : (
        "New"
      )}
    </span>
  );
  return (
    <article className="group relative">
      <Link href={`/rooms/${listing.id}${query}`} className="block rounded-2xl">
        <div className={`relative overflow-hidden rounded-2xl bg-surface ${compact ? "aspect-[20/19]" : "aspect-[20/19] sm:aspect-square"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={listing.photos[0]}
            alt={`${listing.type} in ${listing.area}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {listing.topRated && <span className="absolute left-3 top-3 rounded-full bg-bg/95 px-3 py-1.5 text-xs font-semibold shadow-card">Loved by guests</span>}
        </div>
        {compact ? (
          <div className="mt-2.5 text-[15px] leading-5">
            <h3 className="truncate font-semibold">
              {listing.type} in {listing.area}
            </h3>
            <p className="truncate text-sm text-muted">
              {price} · {rating}
            </p>
          </div>
        ) : (
          <div className="mt-3 text-[15px] leading-5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate font-semibold">
                {listing.type} in {listing.area}, {listing.city}
              </h3>
              <span className="shrink-0">{rating}</span>
            </div>
            <p className="truncate text-muted">{listing.title}</p>
            <p className="truncate text-muted">
              {listing.bedrooms} {listing.bedrooms === 1 ? "bedroom" : "bedrooms"} · {listing.maxGuests} guests
            </p>
            <p className="mt-1.5">
              <span className="font-semibold underline-offset-2 group-hover:underline">{price}</span>
            </p>
          </div>
        )}
      </Link>
      <HeartButton id={listing.id} title={listing.title} saved={saved} className="absolute right-3 top-3" />
    </article>
  );
}
