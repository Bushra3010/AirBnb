import { notFound } from "next/navigation";
import Checkout from "@/components/Checkout";
import { getListing } from "@/lib/data";

export const metadata = { title: "Review your stay · Sarai" };

export default async function BookPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ in?: string; out?: string; guests?: string }>;
}) {
  const listing = getListing((await params).id);
  if (!listing) notFound();
  const sp = await searchParams;
  return <Checkout listing={listing} checkIn={sp.in ?? ""} checkOut={sp.out ?? ""} guests={Math.min(Number(sp.guests) || 1, listing.maxGuests)} />;
}
