"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BedDouble, Building2, Compass, House, Palmtree } from "lucide-react";

const TABS = [
  { label: "All stays", type: "", icon: Compass },
  { label: "Villas", type: "Villa", icon: Palmtree },
  { label: "Homes", type: "Home", icon: House },
  { label: "Flats", type: "Flat", icon: Building2 },
  { label: "Rooms", type: "Room", icon: BedDouble },
];

export default function CategoryTabs({ className = "" }: { className?: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const current = pathname === "/" ? "" : pathname === "/s" ? (params.get("type") ?? "") : null;

  return (
    <nav aria-label="Kinds of stay" className={className}>
      <ul className="no-scrollbar flex gap-6 overflow-x-auto md:justify-center md:gap-8">
        {TABS.map(({ label, type, icon: Icon }) => {
          const active = current === type;
          const q = new URLSearchParams(pathname === "/s" ? params : undefined);
          if (type) q.set("type", type);
          else q.delete("type");
          const href = type || pathname === "/s" ? `/s${q.size ? `?${q}` : ""}` : "/";
          return (
            <li key={label} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex flex-col items-center gap-1 border-b-2 pb-2.5 pt-1 text-xs font-semibold transition-colors md:flex-row md:gap-2 md:text-sm ${
                  active ? "border-text text-text" : "border-transparent text-muted hover:border-border hover:text-text"
                }`}
              >
                <Icon aria-hidden strokeWidth={1.6} className={`size-6 ${active ? "text-accent" : "group-hover:text-text"}`} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
