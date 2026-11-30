"use client";

import { Heart } from "lucide-react";
import Empty from "@/components/Empty";
import ListingCard from "@/components/ListingCard";
import { LISTINGS } from "@/lib/data";
import { useSaved } from "@/lib/store";

export default function WishlistsPage() {
  const saved = useSaved();
  const listings = LISTINGS.filter((l) => saved.includes(l.id));
  return (
    <div className="pt-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Saved places</h1>
      {listings.length === 0 ? (
        <Empty icon={<Heart aria-hidden className="size-6" />} title="Nothing saved yet" body="Tap the heart on any place to keep it here for later." />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      )}
    </div>
  );
}
