"use client";

import { createBrowserClient } from "@supabase/ssr";

// Browser client, used only to upload listing photos straight to storage.
// Storage policies decide who may upload; this key is the public one.
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
