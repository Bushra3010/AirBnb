"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Luggage, Search, UserRound } from "lucide-react";

// Bottom tab bar on phones.
export default function MobileNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/", label: "Explore", icon: Search, on: pathname === "/" || pathname === "/s" || pathname.startsWith("/rooms") },
    { href: "/wishlists", label: "Wishlists", icon: Heart, on: pathname === "/wishlists" },
    { href: "/trips", label: "Trips", icon: Luggage, on: pathname === "/trips" },
    ...(signedIn ? [] : [{ href: "/login", label: "Log in", icon: UserRound, on: pathname === "/login" }]),
  ];
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg md:hidden">
      <ul className="flex justify-center gap-10 py-2">
        {tabs.map(({ href, label, icon: Icon, on }) => (
          <li key={href}>
            <Link href={href} aria-current={on ? "page" : undefined} className={`flex flex-col items-center gap-1 text-[11px] font-medium ${on ? "text-accent" : "text-muted"}`}>
              <Icon aria-hidden className="size-6" strokeWidth={on ? 2.2 : 1.6} />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
