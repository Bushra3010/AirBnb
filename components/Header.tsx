import Link from "next/link";
import { Suspense } from "react";
import { isAdmin } from "@/lib/admin";
import { getUser } from "@/lib/supabase/server";
import CategoryTabs from "./CategoryTabs";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";

export default async function Header() {
  const [user, admin] = await Promise.all([getUser(), isAdmin()]);
  return (
    <>
      <header className="z-40 border-b border-border bg-gradient-to-b from-bg to-surface">
        <div className="shell max-w-none flex items-center gap-4 pt-3 md:h-20 md:pt-0">
          <div className="flex-1 max-md:hidden">
            <Logo />
          </div>
          <Suspense fallback={<div className="h-12 flex-1" />}>
            <CategoryTabs className="min-w-0 max-md:hidden" />
          </Suspense>
          <div className="flex flex-1 items-center justify-end gap-2 max-md:hidden">
            <Link href="/trips" className="rounded-full px-4 py-3 text-sm font-semibold hover:bg-hover">
              Your trips
            </Link>
            <UserMenu user={user ? { email: user.email ?? "", name: user.name } : null} admin={admin} />
          </div>
          <div className="w-full md:hidden">
            <Suspense fallback={<div className="h-14 rounded-full border border-border" />}>
              <SearchBar />
            </Suspense>
          </div>
        </div>
        <div className="shell max-w-none pb-5 pt-1 max-md:hidden">
          <Suspense fallback={<div className="mx-auto h-16 max-w-[850px] rounded-full border border-border bg-bg" />}>
            <SearchBar />
          </Suspense>
        </div>
        <div className="shell max-w-none pt-3 md:hidden">
          <Suspense>
            <CategoryTabs />
          </Suspense>
        </div>
      </header>
      <MobileNav signedIn={!!user} />
    </>
  );
}
