import Link from "next/link";
import { Award, Star } from "lucide-react";
import type { Listing } from "@/lib/data";
import { money, quote } from "@/lib/format";
import HeartButton from "./HeartButton";

export default function ListingCard({ listing, nights = 0, query = "", saved = false }: { listing: Listing; nights?: number; query?: string; saved?: boolean }) {
  const price = nights ? `${money(quote(listing, nights).total)} total` : `${money(listing.pricePerNight)} a night`;
  return (
    <article className="group relative">
      <Link href={`/rooms/${listing.id}${query}`} className="block rounded-2xl">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={listing.photos[0]}
            alt={`${listing.type} in ${listing.area}`}
            loading="lazy"
            className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
          {listing.topRated && (
            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-bg px-2.5 py-1 text-xs font-bold shadow-card">
              <Award aria-hidden className="size-3.5 text-accent" />
              Top rated
            </span>
          )}
        </div>
        <div className="mt-3 flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-bold">
            {listing.type} in {listing.area}
          </h3>
          <span className="flex shrink-0 items-center gap-1 text-sm">
            <Star aria-hidden className="size-3.5 fill-text" />
            <span className="sr-only">Rated</span>
            {listing.rating.toFixed(2)}
          </span>
        </div>
        <p className="truncate text-sm text-muted">{listing.title}</p>
        <p className="mt-1 text-sm">
          <span className="font-bold">{price}</span>
          {nights > 0 && <span className="text-muted"> · {nights} {nights === 1 ? "night" : "nights"}</span>}
        </p>
      </Link>
      <HeartButton id={listing.id} title={listing.title} saved={saved} className="absolute right-3 top-3" />
    </article>
  );
}
