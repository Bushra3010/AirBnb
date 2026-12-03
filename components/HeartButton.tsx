"use client";

import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { Heart } from "lucide-react";
import { toggleSaved } from "@/app/actions";

// overlay: the heart on a photo. plain: a "Save" text button on the listing page.
export default function HeartButton({
  id,
  title,
  saved,
  variant = "overlay",
  className = "",
}: {
  id: string;
  title: string;
  saved: boolean;
  variant?: "overlay" | "plain";
  className?: string;
}) {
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

  const label = shown ? `Remove ${title} from saved` : `Save ${title}`;

  if (variant === "plain") {
    return (
      <button type="button" aria-pressed={shown} aria-label={label} onClick={onClick} disabled={pending} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold underline hover:bg-surface ${className}`}>
        <Heart aria-hidden className={`size-4 ${shown ? "fill-accent text-accent" : ""}`} />
        {shown ? "Saved" : "Save"}
      </button>
    );
  }

  return (
    <button type="button" aria-pressed={shown} aria-label={label} onClick={onClick} disabled={pending} className={`grid size-8 place-items-center transition-transform hover:scale-110 active:scale-95 ${className}`}>
      <Heart aria-hidden strokeWidth={2} className={`size-6 stroke-white drop-shadow ${shown ? "fill-accent" : "fill-black/50"}`} />
    </button>
  );
}
