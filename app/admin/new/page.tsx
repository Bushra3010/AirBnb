import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ListingForm from "@/components/admin/ListingForm";
import { requireAdmin } from "@/lib/admin";
import { AMENITIES, CITY_NAMES, PLACE_TYPES } from "@/lib/data";

export const metadata = { title: "Add a place · Sarai admin" };

export default async function NewPlace() {
  await requireAdmin();
  return (
    <div className="shell max-w-3xl py-8">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
        <ChevronLeft aria-hidden className="size-4" />
        All places
      </Link>
      <h1 className="mb-8 mt-3 text-[26px] font-semibold">Add a place</h1>
      <ListingForm listing={null} cities={CITY_NAMES} types={PLACE_TYPES} amenities={AMENITIES} />
    </div>
  );
}
