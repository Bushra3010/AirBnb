"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { CITY_NAMES } from "@/lib/data";
import { formatDate } from "@/lib/format";

const seg = "flex min-w-0 flex-col rounded-full px-6 py-3 md:py-3.5 hover:bg-hover focus-within:bg-bg focus-within:shadow-pop max-md:rounded-xl max-md:border max-md:border-border max-md:px-4";
const label = "text-xs font-semibold";
const input = "w-full bg-transparent text-sm text-text placeholder:text-muted focus:outline-none";

// A plain GET form: works without JavaScript, and the URL is the search state.
export default function SearchBar() {
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [params]);
  const today = new Date().toISOString().slice(0, 10);
  const where = params.get("where");
  const dates = params.get("in") && params.get("out") ? `${formatDate(params.get("in")!).slice(0, -5)} – ${formatDate(params.get("out")!).slice(0, -5)}` : "Any week";
  const guests = params.get("guests") ? `${params.get("guests")} guests` : "Add guests";

  return (
    <>
      {/* Phones: one pill that opens the full form. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center gap-3 rounded-full border border-border px-5 py-2.5 text-left shadow-pill md:hidden ${open ? "hidden" : ""}`}
      >
        <Search aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">{where || "Where to?"}</span>
          <span className="block truncate text-xs text-muted">
            {dates} · {guests}
          </span>
        </span>
      </button>

      <form
        action="/s"
        role="search"
        key={params.toString()}
        className={`mx-auto max-w-[850px] gap-2 rounded-3xl bg-bg max-md:flex-col max-md:p-4 max-md:shadow-pop md:flex md:items-center md:gap-0 md:rounded-full md:border md:border-border md:shadow-pill ${open ? "flex" : "hidden"}`}
      >
        <div className="flex items-center justify-between md:hidden">
          <p className="text-lg font-semibold">Find a stay</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close search" className="grid size-8 place-items-center rounded-full border border-border">
            <X aria-hidden className="size-4" />
          </button>
        </div>
        {(["type", "max"] as const).map((k) => params.get(k) && <input key={k} type="hidden" name={k} value={params.get(k)!} />)}
        <label className={`${seg} md:flex-[1.4]`}>
          <span className={label}>Where</span>
          <input name="where" list="cities" placeholder="Search destinations" defaultValue={where ?? ""} className={input} />
          <datalist id="cities">
            {CITY_NAMES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>
        <span aria-hidden className="h-8 w-px bg-border max-md:hidden" />
        <label className={`${seg} md:flex-1`}>
          <span className={label}>Check in</span>
          <input name="in" type="date" min={today} defaultValue={params.get("in") ?? ""} className={input} />
        </label>
        <span aria-hidden className="h-8 w-px bg-border max-md:hidden" />
        <label className={`${seg} md:flex-1`}>
          <span className={label}>Check out</span>
          <input name="out" type="date" min={today} defaultValue={params.get("out") ?? ""} className={input} />
        </label>
        <span aria-hidden className="h-8 w-px bg-border max-md:hidden" />
        <div className={`${seg} flex-row items-center gap-2 md:flex-1 md:pr-2`}>
          <label className="min-w-0 flex-1">
            <span className={`${label} block`}>Who</span>
            <input name="guests" type="number" min={1} max={16} placeholder="Add guests" defaultValue={params.get("guests") ?? ""} className={input} />
          </label>
          <button type="submit" className="btn-primary hidden size-12 shrink-0 place-items-center rounded-full md:grid" aria-label="Search">
            <Search aria-hidden className="size-4" strokeWidth={3} />
          </button>
        </div>
        <button type="submit" className="btn-primary mt-2 flex h-12 items-center justify-center gap-2 rounded-xl md:hidden">
          <Search aria-hidden className="size-4" strokeWidth={3} />
          Search
        </button>
      </form>
    </>
  );
}
