"use client";

import Link from "next/link";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const arrow = "grid size-8 place-items-center rounded-full border border-border hover:bg-surface";

export default function CardRow({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.9, behavior: "smooth" });
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-xl font-bold">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-accent underline-offset-4 hover:underline">
          See all
        </Link>
        <div className="ml-auto hidden gap-2 sm:flex">
          <button type="button" aria-label={`Scroll ${title} back`} onClick={() => move(-1)} className={arrow}>
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label={`Scroll ${title} forward`} onClick={() => move(1)} className={arrow}>
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <div
        ref={track}
        tabIndex={0}
        role="group"
        aria-label={title}
        className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 [&>*]:w-64 [&>*]:shrink-0 [&>*]:snap-start"
      >
        {children}
      </div>
    </section>
  );
}
