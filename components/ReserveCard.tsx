"use client";

import Link from "next/link";
import { useState } from "react";
import type { Listing } from "@/lib/data";
import { money, nightsBetween, quote, tripQuery } from "@/lib/format";

const input = "mt-1 h-11 w-full rounded-lg border border-border-input bg-bg px-3 text-sm";

export function PriceLines({ listing, nights }: { listing: Listing; nights: number }) {
  const q = quote(listing, nights);
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt>
          {money(listing.pricePerNight)} × {nights} {nights === 1 ? "night" : "nights"}
        </dt>
        <dd>{money(q.stay)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Cleaning</dt>
        <dd>{money(q.cleaning)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Taxes</dt>
        <dd>{money(q.taxes)}</dd>
      </div>
      <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
        <dt>Total</dt>
        <dd>{money(q.total)}</dd>
      </div>
    </dl>
  );
}

type Range = { checkIn: string; checkOut: string };

export default function ReserveCard({ listing, booked, initial }: { listing: Listing; booked: Range[]; initial: { checkIn: string; checkOut: string; guests: number } }) {
  const [checkIn, setCheckIn] = useState(initial.checkIn);
  const [checkOut, setCheckOut] = useState(initial.checkOut);
  const [guests, setGuests] = useState(Math.min(Math.max(initial.guests, 1), listing.maxGuests));
  const today = new Date().toISOString().slice(0, 10);
  const nights = nightsBetween(checkIn, checkOut);

  let problem = "";
  if (checkIn && checkOut && nights === 0) problem = "Check-out has to be after check-in.";
  else if (checkIn && checkIn < today) problem = "Check-in can't be in the past.";
  else if (nights > 0 && booked.some((b) => checkIn < b.checkOut && checkOut > b.checkIn)) problem = "Some of these nights are already taken. Try other dates.";
  const ready = nights > 0 && !problem;

  return (
    <div className="sticky top-28 rounded-2xl border border-border p-5 shadow-pop">
      <p>
        <span className="text-xl font-extrabold">{money(listing.pricePerNight)}</span> <span className="text-muted">a night</span>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs font-bold">
          Check in
          <input type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={input} />
        </label>
        <label className="text-xs font-bold">
          Check out
          <input type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={input} />
        </label>
        <label className="col-span-2 text-xs font-bold">
          Guests (up to {listing.maxGuests})
          <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={input}>
            {Array.from({ length: listing.maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="alert" className="mt-3 min-h-5 text-sm font-semibold text-danger">
        {problem}
      </p>
      {ready ? (
        <Link
          href={`/book/${listing.id}${tripQuery({ in: checkIn, out: checkOut, guests })}`}
          className="mt-1 block rounded-full bg-accent py-3 text-center font-bold text-on-accent hover:bg-accent-hover"
        >
          Reserve
        </Link>
      ) : (
        <button type="button" disabled className="mt-1 w-full cursor-not-allowed rounded-full bg-surface py-3 font-bold text-muted">
          {problem ? "Change your dates" : "Pick your dates"}
        </button>
      )}
      {ready && (
        <div className="mt-5">
          <PriceLines listing={listing} nights={nights} />
        </div>
      )}
      <p className="mt-4 text-center text-xs text-muted">Nothing is charged until you confirm.</p>
      {booked.length > 0 && (
        <p className="mt-2 text-center text-xs text-muted">
          Taken: {booked.slice(0, 4).map((b) => `${b.checkIn.slice(5)} to ${b.checkOut.slice(5)}`).join(", ")}
          {booked.length > 4 ? " and more" : ""}
        </p>
      )}
    </div>
  );
}
