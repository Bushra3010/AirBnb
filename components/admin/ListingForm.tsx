"use client";

import Link from "next/link";
import { startTransition, useActionState } from "react";
import { saveListing, type AdminFormState } from "@/app/admin/actions";
import type { AdminListing } from "@/lib/admin";
import PhotoManager from "./PhotoManager";

const input = "mt-1 h-12 w-full rounded-lg border border-border-input bg-bg px-3 text-base focus:border-text focus:outline focus:outline-1 focus:outline-text";
const label = "block text-sm font-semibold";
const section = "space-y-4 border-t border-border pt-8";

export default function ListingForm({
  listing,
  cities,
  types,
  amenities,
}: {
  listing: AdminListing | null;
  cities: string[];
  types: string[];
  amenities: string[];
}) {
  const [state, action, pending] = useActionState<AdminFormState, FormData>(saveListing.bind(null, listing?.id ?? null), {});
  const l = listing;
  const bad = (f: string) => (state.field === f ? "border-danger" : "");

  return (
    <form
      // Submitted by hand, not via action=, so React doesn't clear the form
      // when a save fails and the admin keeps what they typed.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="space-y-8"
    >
      <section className="space-y-4">
        <label className={label}>
          Title
          <input name="title" required minLength={5} maxLength={90} defaultValue={l?.title} placeholder="Garden villa with a plunge pool" className={`${input} ${bad("title")}`} />
        </label>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className={label}>
            Kind of place
            <select name="type" required defaultValue={l?.type ?? "Home"} className={input}>
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className={label}>
            City
            <input name="city" required list="admin-cities" defaultValue={l?.city} placeholder="Goa" className={`${input} ${bad("city")}`} />
            <datalist id="admin-cities">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className={label}>
            Area
            <input name="area" required defaultValue={l?.area} placeholder="Assagao" className={`${input} ${bad("area")}`} />
          </label>
        </div>
        <label className={label}>
          Description
          <textarea
            name="description"
            required
            minLength={20}
            maxLength={3000}
            rows={6}
            defaultValue={l?.description}
            className={`${input} h-auto py-3 leading-relaxed ${bad("description")}`}
          />
        </label>
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">Photos</h2>
        <PhotoManager initial={l?.photos ?? []} />
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">Price</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Price per night (₹)
            <input name="pricePerNight" type="number" required min={100} step={1} defaultValue={l?.pricePerNight} className={`${input} ${bad("pricePerNight")}`} />
          </label>
          <label className={label}>
            Cleaning fee (₹)
            <input name="cleaningFee" type="number" required min={0} step={1} defaultValue={l?.cleaningFee ?? 0} className={`${input} ${bad("cleaningFee")}`} />
          </label>
        </div>
        <p className="text-xs text-muted">Guests see one total with 12% taxes added at checkout.</p>
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">Rooms and guests</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ["maxGuests", "Guests", 1, l?.maxGuests ?? 2],
              ["bedrooms", "Bedrooms", 0, l?.bedrooms ?? 1],
              ["beds", "Beds", 1, l?.beds ?? 1],
              ["baths", "Bathrooms", 0, l?.baths ?? 1],
            ] as const
          ).map(([name, text, min, value]) => (
            <label key={name} className={label}>
              {text}
              <input name={name} type="number" required min={min} step={1} defaultValue={value} className={`${input} ${bad(name)}`} />
            </label>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">What this place offers</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {amenities.map((a) => (
            <label key={a} className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="amenities" value={a} defaultChecked={l?.amenities.includes(a)} className="size-5 accent-text" />
              {a}
            </label>
          ))}
        </div>
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">Host and location</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={label}>
            Host first name
            <input name="hostName" required maxLength={60} defaultValue={l?.hostName} className={`${input} ${bad("hostName")}`} />
          </label>
          <label className={label}>
            Hosting since (year)
            <input name="hostSince" type="number" required min={1990} max={new Date().getFullYear()} defaultValue={l?.hostSince ?? new Date().getFullYear()} className={`${input} ${bad("hostSince")}`} />
          </label>
          <label className={label}>
            Latitude <span className="font-normal text-muted">(optional)</span>
            <input name="lat" type="number" step="any" min={-90} max={90} defaultValue={l?.lat} placeholder="15.5494" className={`${input} ${bad("lat")}`} />
          </label>
          <label className={label}>
            Longitude <span className="font-normal text-muted">(optional)</span>
            <input name="lng" type="number" step="any" min={-180} max={180} defaultValue={l?.lng} placeholder="73.7535" className={`${input} ${bad("lng")}`} />
          </label>
        </div>
        <p className="text-xs text-muted">Leave the map position blank to place it in the middle of the city. Guests only see the area until they book.</p>
      </section>

      <section className={section}>
        <h2 className="text-lg font-semibold">Visibility</h2>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="published" defaultChecked={l?.published ?? true} className="mt-0.5 size-5 accent-text" />
          <span>
            <span className="font-semibold">Show on the site</span>
            <span className="block text-muted">Hidden places can't be found or booked. Existing bookings stay.</span>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="topRated" defaultChecked={l?.topRated ?? false} className="mt-0.5 size-5 accent-text" />
          <span>
            <span className="font-semibold">Loved by guests badge</span>
            <span className="block text-muted">Shows the badge on the card and the listing page.</span>
          </span>
        </label>
      </section>

      <div className="sticky bottom-0 z-10 -mx-6 flex items-center gap-4 border-t border-border bg-bg px-6 py-4 max-md:bottom-16">
        <p role="alert" className="flex-1 text-sm font-semibold text-danger">
          {state.error}
        </p>
        <Link href="/admin" className="rounded-lg px-4 py-3 text-sm font-semibold underline hover:bg-surface">
          Cancel
        </Link>
        <button type="submit" disabled={pending} className="btn-primary rounded-lg px-6 py-3 disabled:opacity-60">
          {pending ? "Saving…" : l ? "Save changes" : "Add place"}
        </button>
      </div>
    </form>
  );
}
