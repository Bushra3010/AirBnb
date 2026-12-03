"use client";

import Link from "next/link";
import { useState } from "react";
import type { Listing } from "@/lib/data";
import { formatDate, money, nightsBetween, quote, tripQuery } from "@/lib/format";

const cell = "block px-3 py-2.5 text-[10px] font-bold uppercase tracking-wide focus-within:rounded-lg focus-within:outline focus-within:outline-2 focus-within:outline-text";
const input = "mt-0.5 block w-full bg-transparent text-sm font-normal normal-case tracking-normal focus:outline-none";

export function PriceLines({ listing, nights }: { listing: Listing; nights: number }) {
  const q = quote(listing, nights);
  return (
    <dl className="space-y-3">
      <div className="flex justify-between">
        <dt className="underline">
          {money(listing.pricePerNight)} × {nights} {nights === 1 ? "night" : "nights"}
        </dt>
        <dd>{money(q.stay)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="underline">Cleaning fee</dt>
        <dd>{money(q.cleaning)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="underline">Taxes</dt>
        <dd>{money(q.taxes)}</dd>
      </div>
      <div className="flex justify-between border-t border-border pt-4 font-semibold">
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
    <div className="sticky top-8 rounded-xl border border-border p-6 shadow-[0_6px_16px_rgba(0,0,0,0.12)]">
      <p className="text-[22px] font-semibold">
        {ready ? money(quote(listing, nights).total) : money(listing.pricePerNight)}{" "}
        <span className="text-base font-normal">{ready ? `for ${nights} ${nights === 1 ? "night" : "nights"}` : "night"}</span>
      </p>
      <div className="mt-6 rounded-lg border border-border-input">
        <div className="grid grid-cols-2 border-b border-border-input">
          <label className={`${cell} border-r border-border-input`}>
            Check-in
            <input type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={input} />
          </label>
          <label className={cell}>
            Checkout
            <input type="date" min={checkIn || today} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={input} />
          </label>
        </div>
        <label className={cell}>
          Guests
          <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className={input}>
            {Array.from({ length: listing.maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        </label>
      </div>
      {problem && (
        <p role="alert" className="mt-3 text-sm font-semibold text-danger">
          {problem}
        </p>
      )}
      {ready ? (
        <Link href={`/book/${listing.id}${tripQuery({ in: checkIn, out: checkOut, guests })}`} className="btn-primary mt-4 block rounded-lg py-3.5 text-center">
          Reserve
        </Link>
      ) : (
        <button type="button" disabled className="btn-primary mt-4 w-full cursor-not-allowed rounded-lg py-3.5 opacity-50">
          {problem ? "Change your dates" : "Check availability"}
        </button>
      )}
      <p className="mt-3 text-center text-sm text-muted">You won&apos;t be charged yet</p>
      {ready && (
        <div className="mt-6">
          <PriceLines listing={listing} nights={nights} />
        </div>
      )}
      {booked.length > 0 && (
        <p className="mt-4 border-t border-border pt-4 text-xs text-muted">
          Already booked: {booked.slice(0, 4).map((b) => `${formatDate(b.checkIn).slice(0, -5)} – ${formatDate(b.checkOut).slice(0, -5)}`).join(", ")}
          {booked.length > 4 ? " and more" : ""}
        </p>
      )}
    </div>
  );
}
