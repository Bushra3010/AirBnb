import Link from "next/link";
import { Suspense } from "react";
import { DoorOpen, Heart, LogOut, Luggage, UserRound } from "lucide-react";
import { logOut } from "@/app/actions";
import { getUser } from "@/lib/supabase/server";
import SearchBar from "./SearchBar";

const navLink = "flex items-center gap-2 rounded-full px-3 py-2 hover:bg-surface";

export default async function Header() {
  const user = await getUser();
  return (
    <header className="z-40 border-b border-border bg-bg lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-accent">
          <DoorOpen aria-hidden className="size-6" />
          Sarai
        </Link>
        <nav aria-label="Account" className="order-2 ml-auto flex items-center gap-1 text-sm font-semibold lg:order-3">
          <Link href="/wishlists" className={navLink}>
            <Heart aria-hidden className="size-4" />
            <span className="max-sm:sr-only">Saved</span>
          </Link>
          <Link href="/trips" className={navLink}>
            <Luggage aria-hidden className="size-4" />
            <span className="max-sm:sr-only">Trips</span>
          </Link>
          {user ? (
            <form action={logOut}>
              <button type="submit" className={navLink} title={`Logged in as ${user.email}`}>
                <LogOut aria-hidden className="size-4" />
                <span>Log out{user.name ? ` ${user.name.split(" ")[0]}` : ""}</span>
              </button>
            </form>
          ) : (
            <Link href="/login" className={`${navLink} border border-border`}>
              <UserRound aria-hidden className="size-4" />
              Log in
            </Link>
          )}
        </nav>
        <div className="order-3 w-full lg:order-2 lg:w-auto lg:flex-1">
          <Suspense fallback={<div className="h-14 rounded-2xl bg-surface" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
