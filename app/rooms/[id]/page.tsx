import { notFound } from "next/navigation";
import { Award, Check, MapPin, Star } from "lucide-react";
import HeartButton from "@/components/HeartButton";
import ReserveCard from "@/components/ReserveCard";
import { getBookedRanges, getListing, getSavedIds } from "@/lib/listings";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const listing = await getListing((await params).id);
  return { title: listing ? `${listing.title} · Sarai` : "Not found · Sarai" };
}

export default async function ListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ in?: string; out?: string; guests?: string }>;
}) {
  const listing = await getListing((await params).id);
  if (!listing) notFound();
  const [sp, booked, saved] = await Promise.all([searchParams, getBookedRanges(listing.id), getSavedIds()]);

  return (
    <article className="pt-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{listing.title}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="flex items-center gap-1 font-semibold text-text">
              <Star aria-hidden className="size-4 fill-text" />
              {listing.rating.toFixed(2)} · {listing.reviewCount} reviews
            </span>
            <span className="flex items-center gap-1">
              <MapPin aria-hidden className="size-4" />
              {listing.area}, {listing.city}
            </span>
          </p>
        </div>
        <HeartButton id={listing.id} title={listing.title} saved={saved.includes(listing.id)} className="border border-border" />
      </div>

      <div className="mt-5 grid gap-2 overflow-hidden rounded-2xl sm:grid-cols-4 sm:grid-rows-2">
        {listing.photos.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`${listing.title}, photo ${i + 1}`}
            className={`aspect-[4/3] size-full bg-surface object-cover ${i === 0 ? "sm:col-span-2 sm:row-span-2" : "hidden sm:block"}`}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
        <div className="min-w-0 divide-y divide-border [&>section]:py-6">
          <section className="!pt-0">
            <h2 className="text-xl font-bold">
              {listing.type} hosted by {listing.host.name}
            </h2>
            <p className="mt-1 text-muted">
              {listing.maxGuests} guests · {listing.bedrooms} {listing.bedrooms === 1 ? "bedroom" : "bedrooms"} · {listing.beds} beds · {listing.baths}{" "}
              {listing.baths === 1 ? "bath" : "baths"} · hosting since {listing.host.since}
            </p>
            {listing.topRated && (
              <p className="mt-4 flex items-center gap-3 rounded-2xl border border-border p-4 text-sm">
                <Award aria-hidden className="size-6 shrink-0 text-accent" />
                <span>
                  <strong>Top rated.</strong> Guests score this place among the best on Sarai.
                </span>
              </p>
            )}
          </section>
          <section>
            <h2 className="text-xl font-bold">About this place</h2>
            <p className="mt-2 leading-relaxed">{listing.description}</p>
          </section>
          <section>
            <h2 className="text-xl font-bold">What you get</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {listing.amenities.map((a) => (
                <li key={a} className="flex items-center gap-2">
                  <Check aria-hidden className="size-4 text-success" />
                  {a}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-bold">What guests said</h2>
            {listing.reviews.length === 0 && <p className="mt-2 text-muted">No reviews yet.</p>}
            <ul className="mt-4 grid gap-6 sm:grid-cols-2">
              {listing.reviews.map((r, i) => (
                <li key={i}>
                  <p className="font-bold">{r.author}</p>
                  <p className="text-xs text-muted">
                    {r.rating} out of 5 · {r.month}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">{r.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div>
          <ReserveCard listing={listing} booked={booked} initial={{ checkIn: sp.in ?? "", checkOut: sp.out ?? "", guests: Number(sp.guests) || 1 }} />
        </div>
      </div>
    </article>
  );
}
