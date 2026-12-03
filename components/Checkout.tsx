"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CalendarX, ChevronLeft, ShieldCheck } from "lucide-react";
import { reserve, type FormState } from "@/app/actions";
import type { Listing } from "@/lib/data";
import { formatDate, nightsBetween, tripQuery } from "@/lib/format";
import Empty from "./Empty";
import { PriceLines } from "./ReserveCard";

export default function Checkout({ listing, checkIn, checkOut, guests }: { listing: Listing; checkIn: string; checkOut: string; guests: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(reserve, {});
  const nights = nightsBetween(checkIn, checkOut);
  const back = `/rooms/${listing.id}${tripQuery({ in: checkIn, out: checkOut, guests })}`;

  if (!nights) {
    return <Empty icon={<CalendarX aria-hidden className="size-6" />} title="Those dates don't work" body="Go back to the listing and pick a check-in and a later check-out." cta="Back to the listing" href={back} />;
  }

  return (
    <div className="mx-auto max-w-4xl pt-6">
      <Link href={back} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline">
        <ChevronLeft aria-hidden className="size-4" />
        Back to the listing
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">Review your stay</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <section className="divide-y divide-border [&>div]:py-4">
          <div className="!pt-0">
            <h2 className="font-bold">Dates</h2>
            <p className="text-muted">
              {formatDate(checkIn)} to {formatDate(checkOut)}
            </p>
          </div>
          <div>
            <h2 className="font-bold">Guests</h2>
            <p className="text-muted">
              {guests} {guests === 1 ? "guest" : "guests"}
            </p>
          </div>
          <div>
            <h2 className="font-bold">Payment</h2>
            <p className="flex items-start gap-2 text-sm text-muted">
              <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
              Online payment isn&apos;t switched on yet. Confirming holds the dates; no card is asked for.
            </p>
          </div>
          <form action={action}>
            <input type="hidden" name="listingId" value={listing.id} />
            <input type="hidden" name="checkIn" value={checkIn} />
            <input type="hidden" name="checkOut" value={checkOut} />
            <input type="hidden" name="guests" value={guests} />
            <p role="alert" className="min-h-5 pt-4 text-sm font-semibold text-danger">
              {state.error}
            </p>
            <button
              type="submit"
              disabled={pending}
              className="mt-2 w-full rounded-full bg-accent py-3 font-bold text-on-accent hover:bg-accent-hover disabled:opacity-60"
            >
              {pending ? "Confirming…" : "Confirm reservation"}
            </button>
          </form>
        </section>
        <aside className="h-fit rounded-2xl border border-border p-5">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.photos[0]} alt="" className="size-24 rounded-xl bg-surface object-cover" />
            <div className="min-w-0">
              <p className="font-bold">{listing.title}</p>
              <p className="text-sm text-muted">
                {listing.type} in {listing.area}, {listing.city}
              </p>
            </div>
          </div>
          <div className="mt-5 border-t border-border pt-5">
            <PriceLines listing={listing} nights={nights} />
          </div>
        </aside>
      </div>
    </div>
  );
}
