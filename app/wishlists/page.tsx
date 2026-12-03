import { Heart } from "lucide-react";
import Empty from "@/components/Empty";
import ListingCard from "@/components/ListingCard";
import { getListingsByIds, getSavedIds } from "@/lib/listings";

export const metadata = { title: "Saved places · Sarai" };

export default async function WishlistsPage() {
  const saved = await getSavedIds();
  const byId = new Map((await getListingsByIds(saved)).map((l) => [l.id, l]));
  const listings = saved.map((id) => byId.get(id)).filter((l) => l !== undefined);
  return (
    <div className="shell pt-8">
      <h1 className="text-[32px] font-semibold">Wishlists</h1>
      {listings.length === 0 ? (
        <Empty icon={<Heart aria-hidden className="size-6" />} title="Nothing saved yet" body="Tap the heart on any place to keep it here for later." />
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} saved />
          ))}
        </div>
      )}
    </div>
  );
}
