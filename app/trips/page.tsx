"use client";

import Link from "next/link";
import { Luggage } from "lucide-react";
import Empty from "@/components/Empty";
import { getListing } from "@/lib/data";
import { formatDate, money } from "@/lib/format";
import { cancelBooking, useBookings } from "@/lib/store";

export default function TripsPage() {
  const bookings = useBookings();
  return (
    <div className="mx-auto max-w-3xl pt-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Your trips</h1>
      {bookings.length === 0 ? (
        <Empty icon={<Luggage aria-hidden className="size-6" />} title="No trips yet" body="When you reserve a place, it shows up here with its dates and total." />
      ) : (
        <ul className="mt-6 space-y-4">
          {bookings.map((b) => {
            const l = getListing(b.listingId);
            if (!l) return null;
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
                {!cancelled && (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Cancel your stay at "${l.title}"?`)) cancelBooking(b.id);
                    }}
                    className="h-10 self-start rounded-full border border-border-input px-4 text-sm font-bold hover:bg-surface"
                  >
                    Cancel stay
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
