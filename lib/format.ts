import type { Listing } from "./data";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const money = (n: number) => inr.format(n);

const DAY = 86400000;

export function nightsBetween(checkIn?: string, checkOut?: string) {
  if (!checkIn || !checkOut) return 0;
  const n = Math.round((Date.parse(checkOut) - Date.parse(checkIn)) / DAY);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export const TAX_RATE = 0.12;

// One price for the whole stay, fees and taxes included.
export function quote(listing: Listing, nights: number) {
  const stay = listing.pricePerNight * nights;
  const taxes = Math.round((stay + listing.cleaningFee) * TAX_RATE);
  return { stay, cleaning: listing.cleaningFee, taxes, total: stay + listing.cleaningFee + taxes };
}

export function tripQuery(p: { in?: string; out?: string; guests?: string | number }) {
  const q = new URLSearchParams();
  if (p.in) q.set("in", p.in);
  if (p.out) q.set("out", p.out);
  if (p.guests) q.set("guests", String(p.guests));
  const s = q.toString();
  return s ? `?${s}` : "";
}
