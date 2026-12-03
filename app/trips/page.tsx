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
    <div className="shell max-w-[1120px] pt-8">
      <h1 className="text-[32px] font-semibold">Trips</h1>
      {newId && bookings.some((b) => b.id === newId) && (
        <p role="status" className="mt-4 rounded-xl border border-border px-5 py-4 font-semibold text-success">
          You&apos;re booked. Your stay is below.
        </p>
      )}
      {bookings.length === 0 ? (
        <Empty icon={<Luggage aria-hidden className="size-6" />} title="No trips yet" body="When you reserve a place, it shows up here with its dates and total." />
      ) : (
        <ul className="mt-8 grid gap-6 md:grid-cols-2">
          {bookings.map((b) => {
            const l = b.listing;
            const cancelled = b.status === "cancelled";
            return (
              <li key={b.id} className="flex flex-col overflow-hidden rounded-2xl shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.photos[0]} alt="" className={`aspect-[2/1] w-full bg-surface object-cover ${cancelled ? "grayscale" : ""}`} />
                <div className="min-w-0 flex-1 p-5">
                  <p className={`text-xs font-bold uppercase tracking-wide ${cancelled ? "text-muted" : "text-success"}`}>{cancelled ? "Cancelled" : "Confirmed"}</p>
                  <Link href={`/rooms/${l.id}`} className="text-lg font-semibold hover:underline">
                    {l.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {l.area}, {l.city}
                  </p>
                  <p className="mt-1 text-sm">
                    {formatDate(b.checkIn)} to {formatDate(b.checkOut)} · {b.guests} {b.guests === 1 ? "guest" : "guests"} · {money(b.total)}
                  </p>
                </div>
                {!cancelled && (
                  <div className="px-5 pb-5">
                    <CancelStayButton id={b.id} title={l.title} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
