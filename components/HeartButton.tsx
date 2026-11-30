"use client";

import { Heart } from "lucide-react";
import { toggleSaved, useSaved } from "@/lib/store";

export default function HeartButton({ id, title, className = "" }: { id: string; title: string; className?: string }) {
  const saved = useSaved().includes(id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      onClick={() => toggleSaved(id)}
      className={`grid size-9 place-items-center rounded-full bg-bg/90 shadow-card hover:scale-105 ${className}`}
    >
      <Heart aria-hidden className={`size-4 ${saved ? "fill-danger text-danger" : "text-text"}`} />
    </button>
  );
}
