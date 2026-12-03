"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, UserRound } from "lucide-react";
import { logOut } from "@/app/actions";

const item = "block w-full px-4 py-3 text-left text-sm hover:bg-surface";

export default function UserMenu({ user, admin = false }: { user: { email: string; name: string } | null; admin?: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = (user?.name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={user ? `Account menu for ${user.name || user.email}` : "Account menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-3 rounded-full border border-border bg-bg py-1.5 pl-3.5 pr-1.5 transition-shadow hover:shadow-pill"
      >
        <Menu aria-hidden className="size-4" strokeWidth={2.2} />
        {user ? (
          <span className="grid size-8 place-items-center rounded-full bg-text text-sm font-semibold text-bg">{initial}</span>
        ) : (
          <span className="grid size-8 place-items-center rounded-full bg-muted text-bg">
            <UserRound aria-hidden className="size-5" />
          </span>
        )}
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl bg-bg py-2 shadow-pop">
          {user ? (
            <>
              <p className="truncate px-4 py-2 text-xs text-muted">{user.email}</p>
              <Link role="menuitem" href="/trips" className={`${item} font-semibold`}>
                Trips
              </Link>
              <Link role="menuitem" href="/wishlists" className={`${item} font-semibold`}>
                Wishlists
              </Link>
              {admin && (
                <>
                  <hr className="my-2 border-border" />
                  <Link role="menuitem" href="/admin" className={item}>
                    Admin: manage places
                  </Link>
                </>
              )}
              <hr className="my-2 border-border" />
              <form action={logOut}>
                <button role="menuitem" type="submit" className={item}>
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link role="menuitem" href={`/login?next=${encodeURIComponent(pathname)}`} className={`${item} font-semibold`}>
                Log in
              </Link>
              <Link role="menuitem" href={`/login?mode=signup&next=${encodeURIComponent(pathname)}`} className={item}>
                Sign up
              </Link>
              <hr className="my-2 border-border" />
              <Link role="menuitem" href="/trips" className={item}>
                Trips
              </Link>
              <Link role="menuitem" href="/wishlists" className={item}>
                Wishlists
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
