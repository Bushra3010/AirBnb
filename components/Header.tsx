import Link from "next/link";
import { Suspense } from "react";
import { DoorOpen, Heart, Luggage } from "lucide-react";
import SearchBar from "./SearchBar";

export default function Header() {
  return (
    <header className="z-40 border-b lg:sticky lg:top-0 border-border bg-bg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-accent">
          <DoorOpen aria-hidden className="size-6" />
          Sarai
        </Link>
        <nav aria-label="Account" className="order-2 ml-auto flex items-center gap-1 text-sm font-semibold lg:order-3">
          <Link href="/wishlists" className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-surface">
            <Heart aria-hidden className="size-4" />
            Saved
          </Link>
          <Link href="/trips" className="flex items-center gap-2 rounded-full px-3 py-2 hover:bg-surface">
            <Luggage aria-hidden className="size-4" />
            Trips
          </Link>
        </nav>
        <div className="order-3 w-full lg:order-2 lg:w-auto lg:flex-1">
          <Suspense fallback={<div className="h-14 rounded-2xl bg-surface" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
