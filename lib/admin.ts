import "server-only";
import { notFound } from "next/navigation";
import type { PlaceType } from "./data";
import { createClient, getUserId } from "./supabase/server";

// Admin checks and reads. The database enforces the same rule (is_admin()
// in the policies), so these checks are for showing the right page, not
// the only line of defence.

export async function isAdmin() {
  if (!(await getUserId())) return false;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_admin");
  return !error && data === true;
}

// Pages call this first. Non-admins get a plain 404, so the panel's
// existence isn't advertised.
export async function requireAdmin() {
  if (!(await isAdmin())) notFound();
}

export type AdminListing = {
  id: string;
  title: string;
  description: string;
  type: PlaceType;
  city: string;
  area: string;
  lat: number;
  lng: number;
  pricePerNight: number;
  cleaningFee: number;
  maxGuests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: string[];
  photos: string[];
  hostName: string;
  hostSince: number;
  topRated: boolean;
  published: boolean;
  updatedAt: string;
};

const COLUMNS =
  "id, title, description, place_type, city, area, lat, lng, price_per_night, cleaning_fee, max_guests, bedrooms, beds, baths, amenities, photos, host_name, host_since, top_rated, published, updated_at";

type Row = {
  id: string;
  title: string;
  description: string;
  place_type: PlaceType;
  city: string;
  area: string;
  lat: number;
  lng: number;
  price_per_night: number;
  cleaning_fee: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: string[];
  photos: string[];
  host_name: string;
  host_since: number;
  top_rated: boolean;
  published: boolean;
  updated_at: string;
};

const toAdmin = (r: Row): AdminListing => ({
  id: r.id,
  title: r.title,
  description: r.description,
  type: r.place_type,
  city: r.city,
  area: r.area,
  lat: r.lat,
  lng: r.lng,
  pricePerNight: r.price_per_night,
  cleaningFee: r.cleaning_fee,
  maxGuests: r.max_guests,
  bedrooms: r.bedrooms,
  beds: r.beds,
  baths: r.baths,
  amenities: r.amenities,
  photos: r.photos,
  hostName: r.host_name,
  hostSince: r.host_since,
  topRated: r.top_rated,
  published: r.published,
  updatedAt: r.updated_at,
});

export async function getAdminListings() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select(COLUMNS).order("updated_at", { ascending: false });
  if (error) throw new Error(`Could not load places: ${error.message}`);
  return (data as Row[]).map(toAdmin);
}

export async function getAdminListing(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load this place: ${error.message}`);
  return data ? toAdmin(data as Row) : null;
}
