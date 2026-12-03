import Link from "next/link";
import { BadgePercent } from "lucide-react";
import CardRow from "@/components/CardRow";
import ListingCard from "@/components/ListingCard";
import { getAllListings, getSavedIds } from "@/lib/listings";

const BLURBS: Record<string, string> = {
  Mumbai: "Sea breeze and city lights",
  Goa: "Beaches and slow mornings",
  Jaipur: "Forts and old bazaars",
  Varanasi: "Life along the ghats",
  Udaipur: "Lakes and palaces",
  Manali: "Mountain air",
};

const ROWS: Record<string, string> = {
  Mumbai: "Popular homes in Mumbai",
  Goa: "Stay near the beach in Goa",
  Jaipur: "Courtyard stays in Jaipur",
  Varanasi: "Close to the ghats in Varanasi",
  Udaipur: "Lakeside in Udaipur",
  Manali: "Mountain stays in Manali",
};

export default async function Home() {
  const [listings, saved] = await Promise.all([getAllListings(), getSavedIds()]);
  const cities = [...new Set(listings.map((l) => l.city))];
  return (
    <div className="shell">
      {cities.length === 0 && <p className="mt-10 text-muted">No places are listed yet.</p>}
      {cities.length > 0 && (
        <CardRow title="Destinations for you" wide>
          {cities.map((city) => {
            const inCity = listings.filter((l) => l.city === city);
            const cover = inCity.find((l) => l.type === "Villa" || l.type === "Home") ?? inCity[0];
            return (
              <Link key={city} href={`/s?where=${city}`} className="group block">
                <div className="aspect-square overflow-hidden rounded-2xl bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover.photos[0]} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" />
                </div>
                <p className="mt-2 text-sm font-semibold">{city}</p>
                <p className="text-xs text-muted">{BLURBS[city] ?? `${inCity.length} stays`}</p>
              </Link>
            );
          })}
        </CardRow>
      )}
      {cities.map((city) => (
        <CardRow key={city} title={ROWS[city] ?? `Stays in ${city}`} href={`/s?where=${city}`}>
          {listings
            .filter((l) => l.city === city)
            .map((l) => (
              <ListingCard key={l.id} listing={l} saved={saved.includes(l.id)} compact />
            ))}
        </CardRow>
      ))}
      <p className="pointer-events-none fixed inset-x-0 bottom-8 z-30 hidden justify-center md:flex">
        <span className="flex items-center gap-2 rounded-full bg-bg px-5 py-3 text-sm font-semibold shadow-pop">
          <BadgePercent aria-hidden className="size-5 text-accent" />
          Prices include all fees
        </span>
      </p>
    </div>
  );
}
