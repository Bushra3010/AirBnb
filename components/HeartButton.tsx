"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleSaved } from "@/app/actions";

export default function HeartButton({ id, title, saved, className = "" }: { id: string; title: string; saved: boolean; className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [shown, setShown] = useOptimistic(saved);

  function onClick() {
    start(async () => {
      setShown(!shown);
      const res = await toggleSaved(id, !shown);
      if ("needsLogin" in res) router.push(`/login?next=${encodeURIComponent(pathname)}`);
      else router.refresh();
    });
  }

  return (
    <button
      type="button"
      aria-pressed={shown}
      aria-label={shown ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={onClick}
      disabled={pending}
      className={`grid size-9 place-items-center rounded-full bg-bg/90 shadow-card hover:scale-105 ${className}`}
    >
      <Heart aria-hidden className={`size-4 ${shown ? "fill-danger text-danger" : "text-text"}`} />
    </button>
  );
}
