import Link from "next/link";
import { Luggage } from "lucide-react";
import CancelStayButton from "@/components/CancelStayButton";
import Empty from "@/components/Empty";
import { formatDate, money } from "@/lib/format";
import { getMyBookings } from "@/lib/listings";

export const metadata = { title: "Your trips · Sarai" };

export default async function TripsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const [bookings, { new: newId }] = await Promise.all([getMyBookings(), searchParams]);
  return (
    <div className="mx-auto max-w-3xl pt-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Your trips</h1>
      {newId && bookings.some((b) => b.id === newId) && (
        <p role="status" className="mt-4 rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-success">
          You&apos;re booked. Your stay is below.
        </p>
      )}
      {bookings.length === 0 ? (
        <Empty icon={<Luggage aria-hidden className="size-6" />} title="No trips yet" body="When you reserve a place, it shows up here with its dates and total." />
      ) : (
        <ul className="mt-6 space-y-4">
          {bookings.map((b) => {
            const l = b.listing;
            const cancelled = b.status === "cancelled";
            return (
              <li key={b.id} className="flex flex-col gap-4 rounded-2xl border border-border p-4 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.photos[0]} alt="" className={`h-40 w-full rounded-xl bg-surface object-cover sm:size-28 ${cancelled ? "grayscale" : ""}`} />
                <div className="min-w-0 flex-1">
                  <p className={`text-xs font-bold uppercase tracking-wide ${cancelled ? "text-muted" : "text-success"}`}>{cancelled ? "Cancelled" : "Confirmed"}</p>
                  <Link href={`/rooms/${l.id}`} className="font-bold hover:underline">
                    {l.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {l.area}, {l.city}
                  </p>
                  <p className="mt-1 text-sm">
                    {formatDate(b.checkIn)} to {formatDate(b.checkOut)} · {b.guests} {b.guests === 1 ? "guest" : "guests"} · {money(b.total)}
                  </p>
                </div>
                {!cancelled && <CancelStayButton id={b.id} title={l.title} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
