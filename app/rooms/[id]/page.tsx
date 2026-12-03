import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AirVent,
  BatteryCharging,
  Car,
  ChevronLeft,
  Coffee,
  CookingPot,
  Fence,
  Laptop,
  type LucideIcon,
  MapPin,
  PawPrint,
  ShowerHead,
  Star,
  WashingMachine,
  Waves,
  Wifi,
} from "lucide-react";
import HeartButton from "@/components/HeartButton";
import ReserveCard from "@/components/ReserveCard";
import { getBookedRanges, getListing, getSavedIds } from "@/lib/listings";
import { money } from "@/lib/format";

const AMENITY_ICONS: Record<string, LucideIcon> = {
  Wifi,
  Kitchen: CookingPot,
  "Air conditioning": AirVent,
  "Free parking": Car,
  "Washing machine": WashingMachine,
  Workspace: Laptop,
  Pool: Waves,
  Balcony: Fence,
  Breakfast: Coffee,
  "Pets welcome": PawPrint,
  "Hot water": ShowerHead,
  "Power backup": BatteryCharging,
};

// Wide screens show up to 5 photos in a 4x2 grid: one big, the rest around it.
// Places added in the admin panel can have fewer, so the grid adapts.
function photoCell(i: number, count: number) {
  if (i > 4) return "md:hidden";
  if (count === 1) return "md:col-span-4 md:row-span-2";
  if (count === 2) return "md:col-span-2 md:row-span-2";
  if (i === 0) return "md:col-span-2 md:row-span-2";
  if (count === 3 || (count === 4 && i === 1)) return "md:col-span-2";
  return "";
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} aria-hidden className={`size-2.5 ${i <= value ? "fill-text text-text" : "text-border"}`} />
      ))}
    </span>
  );
}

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
  const kind = listing.type === "Room" ? `Room in ${listing.area}, ${listing.city}` : `Entire ${listing.type.toLowerCase()} in ${listing.area}, ${listing.city}`;
  const years = 2026 - listing.host.since;

  return (
    <article className="shell max-w-[1280px] pt-4 max-lg:pb-20 md:pt-6">
      <Link href="/" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold md:hidden">
        <ChevronLeft aria-hidden className="size-4" />
        Homes
      </Link>
      <div className="flex items-end justify-between gap-4">
        <h1 className="text-[22px] font-semibold leading-tight md:text-[26px]">{listing.title}</h1>
        <HeartButton id={listing.id} title={listing.title} saved={saved.includes(listing.id)} variant="plain" className="shrink-0" />
      </div>

      {/* Photos: swipe on phones, one big and four small on wider screens. */}
      <div className="no-scrollbar -mx-6 mt-4 flex snap-x snap-mandatory overflow-x-auto md:mx-0 md:mt-6 md:grid md:h-[min(60vh,560px)] md:grid-cols-4 md:grid-rows-2 md:gap-2 md:overflow-hidden md:rounded-2xl">
        {listing.photos.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={`${listing.title}, photo ${i + 1} of ${listing.photos.length}`}
            className={`aspect-[4/3] w-full shrink-0 snap-center bg-surface object-cover transition hover:brightness-90 md:aspect-auto md:size-full ${photoCell(i, listing.photos.length)}`}
          />
        ))}
      </div>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_minmax(0,380px)] lg:gap-20">
        <div className="min-w-0 divide-y divide-border [&>section]:py-8">
          <section className="!pt-0">
            <h2 className="text-[22px] font-semibold leading-tight">{kind}</h2>
            <p className="mt-1">
              {plural(listing.maxGuests, "guest")} · {plural(listing.bedrooms, "bedroom")} · {plural(listing.beds, "bed")} · {plural(listing.baths, "bath")}
            </p>
            {listing.topRated ? (
              <div className="mt-6 flex items-center gap-4 rounded-xl border border-border px-6 py-4">
                <p className="text-center text-lg font-semibold leading-5">
                  Loved
                  <br />
                  by guests
                </p>
                <p className="flex-1 text-sm font-semibold max-sm:hidden">One of the most loved homes on Sarai, according to guests</p>
                <div className="border-l border-border pl-4 text-center">
                  <p className="text-lg font-semibold leading-6">{listing.rating.toFixed(2)}</p>
                  <Stars value={5} />
                </div>
                <div className="border-l border-border pl-4 text-center">
                  <p className="text-lg font-semibold leading-6">{listing.reviewCount}</p>
                  <p className="text-xs font-semibold underline">Reviews</p>
                </div>
              </div>
            ) : (
              <p className="mt-2 flex items-center gap-1 font-semibold">
                <Star aria-hidden className="size-4 fill-text" />
                {listing.reviewCount > 0 ? (
                  <>
                    {listing.rating.toFixed(2)} · <span className="underline">{plural(listing.reviewCount, "review")}</span>
                  </>
                ) : (
                  "New · No reviews yet"
                )}
              </p>
            )}
          </section>

          <section className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-text text-lg font-semibold text-bg">{listing.host.name.charAt(0)}</span>
            <div>
              <p className="font-semibold">Hosted by {listing.host.name}</p>
              <p className="text-sm text-muted">{years > 0 ? `${plural(years, "year")} hosting` : "New host"}</p>
            </div>
          </section>

          <section>
            <p className="leading-relaxed">{listing.description}</p>
          </section>

          <section>
            <h2 className="text-[22px] font-semibold">What this place offers</h2>
            <ul className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {listing.amenities.map((a) => {
                const Icon = AMENITY_ICONS[a] ?? Star;
                return (
                  <li key={a} className="flex items-center gap-4">
                    <Icon aria-hidden className="size-6 shrink-0" strokeWidth={1.5} />
                    {a}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-[22px] font-semibold">
              <Star aria-hidden className="size-5 fill-text" />
              {listing.reviewCount > 0 ? `${listing.rating.toFixed(2)} · ${plural(listing.reviewCount, "review")}` : "No reviews yet"}
            </h2>
            {listing.reviews.length === 0 && <p className="mt-4 text-muted">No reviews yet.</p>}
            <ul className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {listing.reviews.map((r, i) => (
                <li key={i}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-full bg-surface text-lg font-semibold">{r.author.charAt(0)}</span>
                    <div>
                      <p className="font-semibold">{r.author}</p>
                      <p className="text-sm text-muted">Stayed in {r.month}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    <Stars value={r.rating} />
                  </div>
                  <p className="mt-1 leading-relaxed">{r.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-[22px] font-semibold">Where you&apos;ll be</h2>
            <p className="mt-4 flex items-center gap-2">
              <MapPin aria-hidden className="size-5" />
              {listing.area}, {listing.city}, India
            </p>
            <p className="mt-2 text-sm text-muted">The exact address is shared after you book.</p>
          </section>
        </div>
        <div id="reserve" className="scroll-mt-6">
          <ReserveCard listing={listing} booked={booked} initial={{ checkIn: sp.in ?? "", checkOut: sp.out ?? "", guests: Number(sp.guests) || 1 }} />
        </div>
      </div>

      {/* Phones: price and a shortcut to the reserve card, above the tab bar. */}
      <div className="fixed inset-x-0 bottom-[61px] z-30 flex items-center justify-between border-t border-border bg-bg px-6 py-3 lg:hidden">
        <p>
          <span className="font-semibold">{money(listing.pricePerNight)}</span> night
          <span className="block text-xs text-muted">All fees included at checkout</span>
        </p>
        <a href="#reserve" className="btn-primary rounded-lg px-6 py-3">
          Reserve
        </a>
      </div>
    </article>
  );
}
