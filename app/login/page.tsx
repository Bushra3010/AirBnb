import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { getUserId } from "@/lib/supabase/server";

export const metadata = { title: "Log in · Sarai" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next?.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/";
  if (await getUserId()) redirect(next);
  return (
    <div className="mx-auto max-w-sm pt-12">
      <AuthForm mode={sp.mode === "signup" ? "signup" : "login"} next={next} linkError={sp.error === "link" ? "That link has expired or was already used. Log in, or sign up again for a new one." : undefined} />
    </div>
  );
}
