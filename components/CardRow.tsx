"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const arrow = "grid size-8 place-items-center rounded-full bg-surface hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40";

// One scrolling row of cards: about 2 on a phone, up to 7 on a wide screen.
export default function CardRow({ title, href, children, wide = false }: { title: string; href?: string; children: React.ReactNode; wide?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const t = track.current;
    if (t) setEdge({ start: t.scrollLeft < 4, end: t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const move = (dir: number) => track.current?.scrollBy({ left: dir * track.current.clientWidth, behavior: "smooth" });
  const heading = (
    <>
      {title}
      {href && <ChevronRight aria-hidden className="size-5" strokeWidth={2.5} />}
    </>
  );

  return (
    <section className="pt-8">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="text-[22px] font-semibold leading-tight">
          {href ? (
            <Link href={href} className="inline-flex items-center gap-1 hover:underline">
              {heading}
            </Link>
          ) : (
            heading
          )}
        </h2>
        <div className="ml-auto hidden gap-2 sm:flex">
          <button type="button" aria-label={`Scroll ${title} back`} onClick={() => move(-1)} disabled={edge.start} className={arrow}>
            <ChevronLeft aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
          <button type="button" aria-label={`Scroll ${title} forward`} onClick={() => move(1)} disabled={edge.end} className={arrow}>
            <ChevronRight aria-hidden className="size-4" strokeWidth={2.5} />
          </button>
        </div>
      </div>
      <div
        ref={track}
        onScroll={update}
        tabIndex={0}
        role="group"
        aria-label={title}
        className={`no-scrollbar -mx-6 grid snap-x grid-flow-col gap-3 overflow-x-auto scroll-px-6 px-6 r4:mx-0 r4:scroll-px-0 r4:px-0 [&>*]:snap-start ${
          wide
            ? "auto-cols-[calc((100%-1.5rem)/3.3)] r4:auto-cols-[calc((100%-3.75rem)/6)] r5:auto-cols-[calc((100%-5.25rem)/8)] r7:auto-cols-[calc((100%-6.75rem)/10)]"
            : "auto-cols-[calc((100%-0.75rem)/2.2)] r4:auto-cols-[calc((100%-2.25rem)/4)] r5:auto-cols-[calc((100%-3rem)/5)] r6:auto-cols-[calc((100%-3.75rem)/6)] r7:auto-cols-[calc((100%-4.5rem)/7)]"
        }`}
      >
        {children}
      </div>
    </section>
  );
}
