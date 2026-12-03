import Link from "next/link";
import CardRow from "@/components/CardRow";
import ListingCard from "@/components/ListingCard";
import { PLACE_TYPES } from "@/lib/data";
import { getAllListings, getSavedIds } from "@/lib/listings";

const HEADINGS: Record<string, string> = {
  Mumbai: "By the sea in Mumbai",
  Goa: "Slow days in Goa",
  Jaipur: "Courtyards of Jaipur",
  Varanasi: "Close to the ghats in Varanasi",
  Udaipur: "Lakeside in Udaipur",
  Manali: "Mountain air in Manali",
};

export default async function Home() {
  const [listings, saved] = await Promise.all([getAllListings(), getSavedIds()]);
  const cities = [...new Set(listings.map((l) => l.city))];
  return (
    <>
      <section className="pt-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Find a place that feels like yours</h1>
        <p className="mt-2 text-muted">Homes, villas and rooms across India. The price you see is the price you pay.</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {PLACE_TYPES.map((t) => (
            <li key={t}>
              <Link href={`/s?type=${t}`} className="block rounded-full border border-border px-4 py-2 text-sm font-semibold hover:border-text">
                {t}s
              </Link>
            </li>
          ))}
        </ul>
      </section>
      {cities.length === 0 && <p className="mt-10 text-muted">No places are listed yet.</p>}
      {cities.map((city) => (
        <CardRow key={city} title={HEADINGS[city] ?? `Stays in ${city}`} href={`/s?where=${city}`}>
          {listings
            .filter((l) => l.city === city)
            .map((l) => (
              <ListingCard key={l.id} listing={l} saved={saved.includes(l.id)} />
            ))}
        </CardRow>
      ))}
    </>
  );
}
