"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { CITY_NAMES } from "@/lib/data";

const field = "flex min-w-0 flex-1 flex-col px-4 py-2 focus-within:bg-surface sm:rounded-full";
const label = "text-xs font-bold";
const input = "w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none";

// A plain GET form: works without JavaScript, and the URL is the search state.
export default function SearchBar() {
  const params = useSearchParams();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form
      action="/s"
      role="search"
      key={params.toString()}
      className="mx-auto flex max-w-3xl flex-col divide-y divide-border rounded-2xl border border-border bg-bg shadow-card sm:flex-row sm:items-center sm:divide-x sm:divide-y-0 sm:rounded-full"
    >
      <label className={field}>
        <span className={label}>Where</span>
        <input name="where" list="cities" placeholder="City or neighbourhood" defaultValue={params.get("where") ?? ""} className={input} />
        <datalist id="cities">
          {CITY_NAMES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </label>
      <label className={field}>
        <span className={label}>Check in</span>
        <input name="in" type="date" min={today} defaultValue={params.get("in") ?? ""} className={input} />
      </label>
      <label className={field}>
        <span className={label}>Check out</span>
        <input name="out" type="date" min={today} defaultValue={params.get("out") ?? ""} className={input} />
      </label>
      <label className={`${field} sm:max-w-28`}>
        <span className={label}>Guests</span>
        <input name="guests" type="number" min={1} max={16} placeholder="Any" defaultValue={params.get("guests") ?? ""} className={input} />
      </label>
      <div className="p-2">
        <button
          type="submit"
          className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-on-accent hover:bg-accent-hover sm:w-10 sm:px-0"
        >
          <Search aria-hidden className="size-4" />
          <span className="sm:sr-only">Search</span>
        </button>
      </div>
    </form>
  );
}
