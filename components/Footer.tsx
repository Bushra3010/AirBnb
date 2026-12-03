import Link from "next/link";
import { CITY_NAMES } from "@/lib/data";

const COLUMNS = [
  { title: "Explore", links: CITY_NAMES.map((c) => ({ label: `Stays in ${c}`, href: `/s?where=${c}` })) },
  {
    title: "Kinds of stay",
    links: [
      { label: "Villas", href: "/s?type=Villa" },
      { label: "Homes", href: "/s?type=Home" },
      { label: "Flats", href: "/s?type=Flat" },
      { label: "Rooms", href: "/s?type=Room" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Trips", href: "/trips" },
      { label: "Wishlists", href: "/wishlists" },
      { label: "Log in", href: "/login" },
      { label: "Sign up", href: "/login?mode=signup" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="shell max-w-none grid gap-8 py-12 md:grid-cols-3">
        {COLUMNS.map((col) => (
          <section key={col.title}>
            <h2 className="text-sm font-semibold">{col.title}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="shell max-w-none flex flex-col gap-2 border-t border-border py-6 text-sm sm:flex-row sm:justify-between">
        <p>© 2026 Sarai · Demo build on sample data</p>
        <p className="font-semibold">₹ INR · Every price includes all fees</p>
      </div>
    </footer>
  );
}
