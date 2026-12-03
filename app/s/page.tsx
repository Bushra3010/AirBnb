import Link from "next/link";
import { SearchX, SlidersHorizontal } from "lucide-react";
import Empty from "@/components/Empty";
import ListingCard from "@/components/ListingCard";
import { PLACE_TYPES, type Listing } from "@/lib/data";
import { getSavedIds, searchListings } from "@/lib/listings";
import { money, nightsBetween, tripQuery } from "@/lib/format";

type Params = { where?: string; in?: string; out?: string; guests?: string; type?: string; max?: string };

const PRICE_CAPS = [3000, 6000, 10000, 20000];
const select = "h-10 rounded-full border border-border bg-bg px-4 text-sm font-medium hover:border-text";

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const nights = nightsBetween(p.in, p.out);
  const [results, saved] = await Promise.all([
    searchListings({
    where: p.where,
    guests: Number(p.guests) || undefined,
    type: p.type || undefined,
    max: Number(p.max) || undefined,
    }),
    getSavedIds(),
  ]);
  const query = tripQuery(p);
  const place = p.where?.trim();

  return (
    <div className="shell pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-lg font-semibold">
          {results.length} {results.length === 1 ? "home" : "homes"}
          {place ? ` in ${place}` : ""}
        </h1>
        <form action="/s" className="ml-auto flex flex-wrap items-center gap-2">
          {(["where", "in", "out", "guests"] as const).map((k) => p[k] && <input key={k} type="hidden" name={k} value={p[k]} />)}
          <SlidersHorizontal aria-hidden className="size-4 text-muted" />
          <label>
            <span className="sr-only">Place type</span>
            <select name="type" defaultValue={p.type ?? ""} className={select}>
              <option value="">Any type</option>
              {PLACE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Highest price per night</span>
            <select name="max" defaultValue={p.max ?? ""} className={select}>
              <option value="">Any price</option>
              {PRICE_CAPS.map((c) => (
                <option key={c} value={c}>
                  Up to {money(c)} a night
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="h-10 rounded-full bg-text px-5 text-sm font-semibold text-bg hover:bg-black">
            Apply
          </button>
        </form>
      </div>

      {results.length === 0 ? (
        <Empty
          icon={<SearchX aria-hidden className="size-6" />}
          title="Nothing fits that search"
          body="Try a different city, fewer guests or a higher price cap."
          cta="Clear the search"
          href="/s"
        />
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem] xl:grid-cols-[1fr_32rem]">
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 2xl:grid-cols-3">
            {results.map((l) => (
              <ListingCard key={l.id} listing={l} nights={nights} query={query} saved={saved.includes(l.id)} />
            ))}
          </div>
          <MapPanel listings={results} query={query} />
        </div>
      )}
    </div>
  );
}

// Price pins placed by latitude and longitude. No map tiles yet: see build-log.
function MapPanel({ listings, query }: { listings: Listing[]; query: string }) {
  const lats = listings.map((l) => l.lat);
  const lngs = listings.map((l) => l.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const pos = (v: number, min: number, max: number) => (max === min ? 50 : 8 + ((v - min) / (max - min)) * 84);
  return (
    <aside aria-label="Where these places are" className="sticky top-6 hidden h-[calc(100vh-3rem)] overflow-hidden rounded-2xl border border-border bg-[#e8efe9] lg:block">
      <div className="absolute inset-0 bg-[linear-gradient(#d6e0d8_1px,transparent_1px),linear-gradient(90deg,#d6e0d8_1px,transparent_1px)] bg-[size:4rem_4rem]" />
      {listings.map((l) => (
        <Link
          key={l.id}
          href={`/rooms/${l.id}${query}`}
          title={`${l.type} in ${l.area}, ${l.city}`}
          style={{ left: `${pos(l.lng, minLng, maxLng)}%`, top: `${100 - pos(l.lat, minLat, maxLat)}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-bg px-3 py-1.5 text-sm font-semibold shadow-pill transition-transform hover:z-10 hover:scale-110 hover:bg-text hover:text-bg focus-visible:z-10"
        >
          {money(l.pricePerNight)}
        </Link>
      ))}
      <p className="absolute bottom-3 left-3 rounded-full bg-bg px-3 py-1 text-xs text-muted shadow-card">Relative positions, per night</p>
    </aside>
  );
}
