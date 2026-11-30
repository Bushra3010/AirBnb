import Link from "next/link";
import CardRow from "@/components/CardRow";
import ListingCard from "@/components/ListingCard";
import { CITY_NAMES, LISTINGS, PLACE_TYPES } from "@/lib/data";

const HEADINGS: Record<string, string> = {
  Mumbai: "By the sea in Mumbai",
  Goa: "Slow days in Goa",
  Jaipur: "Courtyards of Jaipur",
  Varanasi: "Close to the ghats in Varanasi",
  Udaipur: "Lakeside in Udaipur",
  Manali: "Mountain air in Manali",
};

export default function Home() {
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
      {CITY_NAMES.map((city) => (
        <CardRow key={city} title={HEADINGS[city] ?? city} href={`/s?where=${city}`}>
          {LISTINGS.filter((l) => l.city === city).map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </CardRow>
      ))}
    </>
  );
}
