"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient, getUserId } from "@/lib/supabase/server";

export type FormState = { error?: string; message?: string };

// Only same-site paths, so ?next= can't send people to another site.
function safeNext(value: FormDataEntryValue | null) {
  const s = typeof value === "string" ? value : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
}

const credentials = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(8, "Use at least 8 characters for your password.").max(72),
});

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.code === "email_not_confirmed" ? "Confirm your email first: check your inbox for our link." : "That email and password don't match." };
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

const signUpInput = credentials.extend({ name: z.string().trim().min(1, "Tell us your name.").max(80) });

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signUpInput.safeParse({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { name: parsed.data.name },
      emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(safeNext(form.get("next")))}`,
    },
  });
  if (error) return { error: error.message };
  if (data.session) {
    revalidatePath("/", "layout");
    redirect(safeNext(form.get("next")));
  }
  return { message: "Almost there. We sent you a link: open it to confirm your email, then log in." };
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function toggleSaved(listingId: string, save: boolean) {
  const userId = await getUserId();
  if (!userId) return { needsLogin: true };
  const id = z.string().min(1).max(64).parse(listingId);
  const supabase = await createClient();
  const { error } = save
    ? await supabase.from("wishlist_items").upsert({ user_id: userId, listing_id: id }, { onConflict: "user_id,listing_id", ignoreDuplicates: true })
    : await supabase.from("wishlist_items").delete().eq("listing_id", id);
  if (error) return { error: "Couldn't update your saved places. Try again." };
  revalidatePath("/wishlists");
  return { saved: save };
}

const bookingInput = z.object({
  listingId: z.string().min(1).max(64),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.coerce.number().int().min(1).max(32),
});

export async function reserve(_: FormState, form: FormData): Promise<FormState> {
  const parsed = bookingInput.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Those booking details don't look right. Go back and pick your dates again." };
  const { listingId, checkIn, checkOut, guests } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_booking", {
    p_listing_id: listingId,
    p_check_in: checkIn,
    p_check_out: checkOut,
    p_guests: guests,
  });
  if (error) {
    // Messages raised by create_booking are written for guests; anything else is not.
    const known = ["22023", "23P01", "P0002", "28000"].includes(error.code);
    return { error: known ? error.message : "Something went wrong. Nothing was booked; please try again." };
  }
  revalidatePath("/trips");
  redirect(`/trips?new=${data}`);
}

export async function cancelStay(form: FormData) {
  const id = z.uuid().parse(form.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: id });
  if (error) throw new Error("Couldn't cancel that stay.");
  revalidatePath("/trips");
}
