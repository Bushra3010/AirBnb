import "server-only";
import type { Listing, PlaceType } from "./data";
import { createClient, getUserId } from "./supabase/server";

// Server-side data layer. Screens call these and nothing else.
// Public lists filter on published themselves: admins can read hidden places
// (see the admin policies), and those must not leak into browse and search.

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
  rating: number | string;
  review_count: number;
  top_rated: boolean;
  max_guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  amenities: string[];
  photos: string[];
  host_name: string;
  host_since: number;
  reviews?: { author_name: string; rating: number; body: string; stayed_month: string }[];
};

const CARD_COLUMNS =
  "id, title, description, place_type, city, area, lat, lng, price_per_night, cleaning_fee, rating, review_count, top_rated, max_guests, bedrooms, beds, baths, amenities, photos, host_name, host_since";

function toListing(r: Row): Listing {
  return {
    id: r.id,
    title: r.title,
    type: r.place_type,
    city: r.city,
    area: r.area,
    lat: r.lat,
    lng: r.lng,
    pricePerNight: r.price_per_night,
    cleaningFee: r.cleaning_fee,
    rating: Number(r.rating),
    reviewCount: r.review_count,
    topRated: r.top_rated,
    maxGuests: r.max_guests,
    bedrooms: r.bedrooms,
    beds: r.beds,
    baths: r.baths,
    amenities: r.amenities,
    photos: r.photos,
    host: { name: r.host_name, since: r.host_since },
    description: r.description,
    reviews: (r.reviews ?? []).map((v) => ({ author: v.author_name, rating: v.rating, body: v.body, month: v.stayed_month })),
  };
}

function fail(what: string, error: { message: string }): never {
  throw new Error(`Could not load ${what}: ${error.message}`);
}

export async function getAllListings() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select(CARD_COLUMNS).eq("published", true).order("city").order("id");
  if (error) fail("listings", error);
  return (data as Row[]).map(toListing);
}

export type SearchQuery = { where?: string; guests?: number; type?: string; max?: number };

export async function searchListings(q: SearchQuery) {
  const supabase = await createClient();
  let query = supabase.from("listings").select(CARD_COLUMNS).eq("published", true);
  const where = q.where?.trim().replace(/[%_,()]/g, "");
  if (where) query = query.or(`city.ilike.%${where}%,area.ilike.%${where}%`);
  if (q.guests) query = query.gte("max_guests", q.guests);
  if (q.type) query = query.eq("place_type", q.type);
  if (q.max) query = query.lte("price_per_night", q.max);
  const { data, error } = await query.order("rating", { ascending: false }).limit(200);
  if (error) fail("search results", error);
  return (data as Row[]).map(toListing);
}

export async function getListing(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(`${CARD_COLUMNS}, reviews(author_name, rating, body, stayed_month)`)
    .eq("id", id)
    .maybeSingle();
  if (error) fail("this place", error);
  return data ? toListing(data as Row) : null;
}

export async function getListingsByIds(ids: string[]) {
  if (ids.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("listings").select(CARD_COLUMNS).eq("published", true).in("id", ids);
  if (error) fail("listings", error);
  return (data as Row[]).map(toListing);
}

export async function getBookedRanges(listingId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("booked_ranges", { p_listing_id: listingId });
  if (error) fail("availability", error);
  return (data as { check_in: string; check_out: string }[]).map((r) => ({ checkIn: r.check_in, checkOut: r.check_out }));
}

// Saved listing ids for the signed-in user; empty when signed out.
export async function getSavedIds() {
  const userId = await getUserId();
  if (!userId) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("wishlist_items").select("listing_id").order("created_at", { ascending: false });
  if (error) fail("saved places", error);
  return data.map((r) => r.listing_id as string);
}

export type Booking = {
  id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: "confirmed" | "cancelled";
  listing: Listing;
};

export async function getMyBookings(): Promise<Booking[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select(`id, listing_id, check_in, check_out, guests, total, status, listing:listings(${CARD_COLUMNS})`)
    .order("check_in", { ascending: false });
  if (error) fail("your trips", error);
  return (data as unknown as (Omit<Row, never> & { id: string; listing_id: string; check_in: string; check_out: string; guests: number; total: number; status: "confirmed" | "cancelled"; listing: Row })[]).map(
    (b) => ({
      id: b.id,
      listingId: b.listing_id,
      checkIn: b.check_in,
      checkOut: b.check_out,
      guests: b.guests,
      total: b.total,
      status: b.status,
      listing: toListing(b.listing),
    }),
  );
}
