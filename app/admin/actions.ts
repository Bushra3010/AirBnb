"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { isAdmin } from "@/lib/admin";
import { AMENITIES, PLACE_TYPES } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";

export type AdminFormState = { error?: string; field?: string };

const BUCKET = "listing-photos";
const thisYear = new Date().getFullYear();

const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);
const whole = (label: string, min: number, max: number) =>
  z.coerce.number({ error: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(min, `${label} must be at least ${min}.`).max(max, `${label} can be at most ${max}.`);

const listingInput = z.object({
  title: z.string().trim().min(5, "Give the place a title of at least 5 characters.").max(90, "Keep the title under 90 characters."),
  type: z.enum(PLACE_TYPES as [string, ...string[]], { error: "Choose the kind of place." }),
  city: z.string().trim().min(2, "Enter the city.").max(60),
  area: z.string().trim().min(2, "Enter the neighbourhood or area.").max(60),
  description: z.string().trim().min(20, "Describe the place in at least 20 characters.").max(3000, "Keep the description under 3000 characters."),
  pricePerNight: whole("Price per night", 100, 1_000_000),
  cleaningFee: whole("Cleaning fee", 0, 100_000),
  maxGuests: whole("Guests", 1, 30),
  bedrooms: whole("Bedrooms", 0, 30),
  beds: whole("Beds", 1, 50),
  baths: whole("Bathrooms", 0, 30),
  hostName: z.string().trim().min(1, "Enter the host's first name.").max(60),
  hostSince: whole("Hosting since", 1990, thisYear),
  lat: z.preprocess(blankToUndefined, z.coerce.number({ error: "Latitude must be a number." }).min(-90).max(90).optional()),
  lng: z.preprocess(blankToUndefined, z.coerce.number({ error: "Longitude must be a number." }).min(-180).max(180).optional()),
  amenities: z.array(z.enum(AMENITIES as [string, ...string[]])).max(AMENITIES.length),
  photos: z
    .array(z.string().url("One of the photos has a broken link.").startsWith("https://", "Photo links must start with https://"))
    .min(1, "Add at least one photo. The first one is the cover.")
    .max(20, "Use at most 20 photos."),
  published: z.boolean(),
  topRated: z.boolean(),
});

function readForm(form: FormData) {
  let photos: unknown = [];
  try {
    photos = JSON.parse(String(form.get("photos") ?? "[]"));
  } catch {}
  return {
    title: form.get("title"),
    type: form.get("type"),
    city: form.get("city"),
    area: form.get("area"),
    description: form.get("description"),
    pricePerNight: form.get("pricePerNight"),
    cleaningFee: form.get("cleaningFee"),
    maxGuests: form.get("maxGuests"),
    bedrooms: form.get("bedrooms"),
    beds: form.get("beds"),
    baths: form.get("baths"),
    hostName: form.get("hostName"),
    hostSince: form.get("hostSince"),
    lat: form.get("lat"),
    lng: form.get("lng"),
    amenities: form.getAll("amenities"),
    photos,
    published: form.get("published") === "on",
    topRated: form.get("topRated") === "on",
  };
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30) || "place";

// Photos uploaded to our bucket, as storage paths, so they can be cleaned up.
function ownPaths(urls: string[]) {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  return urls.flatMap((u) => {
    const i = u.indexOf(marker);
    return i === -1 ? [] : [decodeURIComponent(u.slice(i + marker.length))];
  });
}

export async function saveListing(id: string | null, _: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Only admins can change places." };
  const parsed = listingInput.safeParse(readForm(form));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: issue.message, field: String(issue.path[0] ?? "") };
  }
  const v = parsed.data;
  const supabase = await createClient();

  // No map pin given: use the middle of the other places in that city.
  let { lat, lng } = v;
  if (lat === undefined || lng === undefined) {
    const { data } = await supabase.from("listings").select("lat, lng").ilike("city", v.city).limit(200);
    if (!data?.length) return { error: `No other places in ${v.city} yet, so add the latitude and longitude for this one.`, field: "lat" };
    lat ??= data.reduce((s, r) => s + r.lat, 0) / data.length;
    lng ??= data.reduce((s, r) => s + r.lng, 0) / data.length;
  }

  const row = {
    title: v.title,
    place_type: v.type,
    city: v.city,
    area: v.area,
    description: v.description,
    price_per_night: v.pricePerNight,
    cleaning_fee: v.cleaningFee,
    max_guests: v.maxGuests,
    bedrooms: v.bedrooms,
    beds: v.beds,
    baths: v.baths,
    host_name: v.hostName,
    host_since: v.hostSince,
    lat,
    lng,
    amenities: v.amenities,
    photos: v.photos,
    published: v.published,
    top_rated: v.topRated,
    updated_at: new Date().toISOString(),
  };

  if (id) {
    const { data: before } = await supabase.from("listings").select("photos").eq("id", id).maybeSingle();
    const { error, count } = await supabase.from("listings").update(row, { count: "exact" }).eq("id", id);
    if (error) return { error: `Could not save: ${error.message}` };
    if (!count) return { error: "This place no longer exists." };
    // Photos taken off the listing are deleted from storage too.
    const dropped = ownPaths((before?.photos as string[] | undefined) ?? []).filter((p) => !ownPaths(v.photos).includes(p));
    if (dropped.length) await supabase.storage.from(BUCKET).remove(dropped);
  } else {
    id = `${slug(v.city)}-${crypto.randomUUID().slice(0, 6)}`;
    const { error } = await supabase.from("listings").insert({ id, ...row });
    if (error) return { error: `Could not add the place: ${error.message}` };
  }

  revalidatePath("/", "layout");
  redirect(`/admin?saved=${encodeURIComponent(id)}`);
}

export async function setPublished(id: string, published: boolean) {
  if (!(await isAdmin())) return;
  const supabase = await createClient();
  await supabase.from("listings").update({ published, updated_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/", "layout");
}

export async function deleteListing(id: string): Promise<AdminFormState> {
  if (!(await isAdmin())) return { error: "Only admins can remove places." };
  const supabase = await createClient();
  const { data: before } = await supabase.from("listings").select("photos").eq("id", id).maybeSingle();
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) {
    // bookings.listing_id is "on delete restrict": a booked place can't vanish.
    if (error.code === "23503") return { error: "This place has bookings, so it can't be removed. Hide it instead." };
    return { error: `Could not remove: ${error.message}` };
  }
  const paths = ownPaths((before?.photos as string[] | undefined) ?? []);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
  revalidatePath("/", "layout");
  redirect("/admin?removed=1");
}
