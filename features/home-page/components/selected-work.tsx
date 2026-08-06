"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  Scene,
  SceneLayer,
  ScrubIn,
  ScrubLine,
} from "@/components/shared/scroll";
import { cn } from "@/lib/utils";

export interface WorkItem {
  _id: string;
  title: string;
  slug: string;
  price: string;
  category?: string;
  imageUrl: string;
}

export default function SelectedWork({ items }: { items: WorkItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="work" className="relative scroll-mt-20">
      <div className="mx-auto w-full max-w-7xl px-6 py-20">
        <ScrubIn>
          <p className="mb-8 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            (03) — Selected pieces
          </p>
        </ScrubIn>
        <h2 className="font-serif text-[clamp(2.5rem,9vw,7rem)] leading-[0.9] tracking-[-0.03em] text-on-surface">
          <ScrubLine>Recent</ScrubLine>
          <ScrubLine index={1} className="pl-[10vw] italic">
            work
          </ScrubLine>
        </h2>
      </div>

      {/* Each piece gets its own pinned scene — a real timeline per project
          rather than four rows that flick past in one screen of scrolling. */}
      {items.map((item, i) => (
        <WorkScene key={item._id} item={item} index={i} />
      ))}

      <div className="mx-auto w-full max-w-7xl px-6 py-20">
        <ScrubIn>
          <Link
            href="/products"
            className="group/all inline-flex items-baseline gap-3 font-mono text-[11px] tracking-[0.05em] text-on-surface uppercase"
          >
            View the full catalogue
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover/all:translate-x-1 group-hover/all:-translate-y-1"
              strokeWidth={1.5}
            />
          </Link>
        </ScrubIn>
      </div>
    </section>
  );
}

function WorkScene({ item, index }: { item: WorkItem; index: number }) {
  const flipped = index % 2 === 1;
  const number = String(index + 1).padStart(2, "0");

  return (
    <Scene length={1.35} stageClassName="flex items-center overflow-hidden">
      {/* Layer 1 — ghost numeral, slowest, present on mobile too (just smaller) */}
      <div
        className={cn(
          "pointer-events-none absolute inset-y-0 z-0 flex items-center overflow-hidden select-none",
          flipped ? "right-0" : "left-0",
        )}
      >
        <SceneLayer x={flipped ? [-140, 140] : [140, -140]} className="w-max">
          <span
            aria-hidden
            className="block font-serif text-[34vw] leading-[1.15] text-on-surface/[0.06] tabular-nums md:text-[18vw]"
          >
            {number}
          </span>
        </SceneLayer>
      </div>

      <Link
        href={`/products/${item.slug}`}
        className="group/work relative z-10 block w-full"
      >
        {/* Layer 2 — metadata on paper, barely moves */}
        <SceneLayer range={[0, 0.55]} y={[36, -18]} opacity={[0, 1]}>
          <div className="mx-auto w-full max-w-7xl px-6">
            <div
              className={cn(
                "mb-5 flex items-center gap-6 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase",
                flipped && "md:flex-row-reverse",
              )}
            >
              <span className="tabular-nums">{number}</span>
              <span className="h-px flex-1 bg-outline-variant" />
              {item.category && <span>{item.category}</span>}
            </div>
          </div>
        </SceneLayer>

        {/* Layer 3 — image, medium travel, scrubbed zoom */}
        <SceneLayer
          y={[70, -70]}
          scale={[1.1, 1]}
          className={cn(
            "relative w-full",
            flipped ? "md:ml-auto md:w-[92%]" : "md:mr-auto md:w-[92%]",
          )}
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low sm:aspect-[3/2] md:aspect-[16/9]">
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              className="object-cover saturate-[0.94] contrast-[1.03]"
              sizes="(max-width: 768px) 100vw, 92vw"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/25 via-45% to-transparent"
            />

            {/* Layer 4 — caption. Nested inside the image layer so it inherits
                the image's travel and can never slide off the scrim; its own
                smaller offset gives it a distinct speed within that frame. */}
            <SceneLayer
              range={[0.1, 0.75]}
              y={[46, 0]}
              opacity={[0, 1]}
              className="absolute inset-x-0 bottom-0 z-10 p-6 md:p-12"
            >
              <div
                className={cn(
                  "mx-auto w-full max-w-6xl",
                  flipped && "md:text-right",
                )}
              >
                <h3 className="font-serif text-[clamp(2rem,6vw,4.75rem)] leading-[0.95] tracking-[-0.03em] text-inverse-on-surface">
                  {item.title}
                </h3>
                <div
                  className={cn(
                    "mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-3",
                    flipped && "md:justify-end",
                  )}
                >
                  <span className="font-mono text-xl text-inverse-on-surface tabular-nums md:text-2xl">
                    {item.price}
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.05em] text-inverse-on-surface/75 uppercase">
                    View piece
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform duration-500 group-hover/work:translate-x-1 group-hover/work:-translate-y-1"
                      strokeWidth={1.5}
                    />
                  </span>
                </div>
              </div>
            </SceneLayer>
          </div>
        </SceneLayer>
      </Link>
    </Scene>
  );
}
