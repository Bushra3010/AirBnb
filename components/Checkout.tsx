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
    <div className="shell max-w-[1120px] pt-8">
      <div className="flex items-center gap-3">
        <Link href={back} aria-label="Back to the listing" className="grid size-10 place-items-center rounded-full hover:bg-surface">
          <ChevronLeft aria-hidden className="size-5" />
        </Link>
        <h1 className="text-[26px] font-semibold md:text-[32px]">Confirm your stay</h1>
      </div>
      <div className="mt-8 grid gap-12 md:grid-cols-[1fr_minmax(0,440px)] md:gap-20">
        <section className="divide-y divide-border [&>div]:py-6">
          <h2 className="pb-2 text-[22px] font-semibold">Your trip</h2>
          <div>
            <h3 className="font-semibold">Dates</h3>
            <p className="text-muted">
              {formatDate(checkIn)} to {formatDate(checkOut)}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Guests</h3>
            <p className="text-muted">
              {guests} {guests === 1 ? "guest" : "guests"}
            </p>
          </div>
          <div>
            <h3 className="font-semibold">Payment</h3>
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
              className="btn-primary mt-2 w-full rounded-lg py-3.5 disabled:opacity-60 md:w-auto md:px-8"
            >
              {pending ? "Confirming…" : "Confirm reservation"}
            </button>
          </form>
        </section>
        <aside className="h-fit rounded-xl border border-border p-6">
          <div className="flex gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.photos[0]} alt="" className="h-24 w-32 rounded-lg bg-surface object-cover" />
            <div className="min-w-0">
              <p className="font-semibold">{listing.title}</p>
              <p className="text-sm text-muted">
                {listing.type} in {listing.area}, {listing.city}
              </p>
            </div>
          </div>
          <h2 className="mt-6 border-t border-border pt-6 text-[22px] font-semibold">Price details</h2>
          <div className="mt-4">
            <PriceLines listing={listing} nights={nights} />
          </div>
        </aside>
      </div>
    </div>
  );
}
