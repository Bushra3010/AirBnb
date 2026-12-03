import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import ListingForm from "@/components/admin/ListingForm";
import { DeleteButton } from "@/components/admin/RowActions";
import { getAdminListing, getAdminListings, requireAdmin } from "@/lib/admin";
import { AMENITIES, CITY_NAMES, PLACE_TYPES } from "@/lib/data";

export const metadata = { title: "Edit place · Sarai admin" };

export default async function EditPlace({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [listing, all] = await Promise.all([getAdminListing(id), getAdminListings()]);
  if (!listing) notFound();
  const cities = [...new Set([...CITY_NAMES, ...all.map((l) => l.city)])].sort();

  return (
    <div className="shell max-w-3xl py-8">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
        <ChevronLeft aria-hidden className="size-4" />
        All places
      </Link>
      <div className="mb-8 mt-3 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-[26px] font-semibold leading-tight">Edit place</h1>
        {listing.published && (
          <Link href={`/rooms/${listing.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold underline">
            View on the site
            <ExternalLink aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      <ListingForm listing={listing} cities={cities} types={PLACE_TYPES} amenities={AMENITIES} />
      <section className="mt-12 flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border p-6">
        <div>
          <h2 className="font-semibold">Remove this place</h2>
          <p className="mt-1 text-sm text-muted">Deletes it with its reviews and photos. Places with bookings can only be hidden.</p>
        </div>
        <DeleteButton id={listing.id} title={listing.title} />
      </section>
    </div>
  );
}
