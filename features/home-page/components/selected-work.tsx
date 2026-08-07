"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrubIn, ScrubLine } from "@/components/shared/scroll";
import { HorizontalTrack } from "@/components/shared/gsap";

export interface WorkItem {
  _id: string;
  title: string;
  slug: string;
  price: string;
  category?: string;
  imageUrl: string;
}

/**
 * (03). The catalogue teaser.
 *
 * Previously four stacked pinned scenes — 5.4 screens of scrolling to see four
 * pieces, on a site whose primary visitor is browsing on a phone. It is now one
 * pinned horizontal track: the same choreography in a third of the distance,
 * and the sideways travel makes it read as a shelf rather than a feed.
 *
 * Under `md` the track is a native scroll-snap carousel — no pinning, no
 * hijacked scroll direction, and swiping a row of pieces is the gesture a phone
 * user already expects.
 */
export default function SelectedWork({ items }: { items: WorkItem[] }) {
  if (items.length === 0) return null;

  return (
    <section id="work" className="relative scroll-mt-20">
      <div className="mx-auto w-full max-w-7xl px-6 pt-20 pb-12">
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

      <HorizontalTrack
        className="flex h-[calc(100svh_-_var(--nav-h))] items-center"
        trackClassName="w-full items-stretch gap-6 px-6 pb-14 md:gap-[3vw] md:px-[4vw]"
      >
        {items.map((item, i) => (
          <WorkSlide key={item._id} item={item} index={i} />
        ))}
        <CatalogueSlide count={items.length} />
      </HorizontalTrack>
    </section>
  );
}

function WorkSlide({ item, index }: { item: WorkItem; index: number }) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/products/${item.slug}`}
      className="group/work flex w-[78vw] shrink-0 snap-center flex-col md:w-[42vw]"
    >
      <div className="mb-4 flex items-center gap-4 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
        <span className="tabular-nums">{number}</span>
        <span className="h-px flex-1 bg-outline-variant" />
        {item.category && <span>{item.category}</span>}
      </div>

      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low md:aspect-[3/4]">
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          className="object-cover saturate-[0.94] contrast-[1.03] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/work:scale-[1.04]"
          sizes="(max-width: 768px) 78vw, 42vw"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/20 via-45% to-transparent"
        />

        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
          <h3 className="font-serif text-[clamp(1.75rem,3.4vw,3.25rem)] leading-[0.95] tracking-[-0.03em] text-inverse-on-surface">
            {item.title}
          </h3>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <span className="font-mono text-lg text-inverse-on-surface tabular-nums">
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
      </div>
    </Link>
  );
}

/** Terminal slide — the track ends by handing you the rest of the catalogue. */
function CatalogueSlide({ count }: { count: number }) {
  return (
    <Link
      href="/products"
      className="group/all flex w-[78vw] shrink-0 snap-center flex-col justify-end border-l border-outline-variant py-8 pl-6 md:w-[30vw] md:pl-[3vw]"
    >
      <p className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums">
        {String(count).padStart(2, "0")} of many
      </p>
      <h3 className="mt-6 font-serif text-[clamp(2rem,4.5vw,4rem)] leading-[0.92] tracking-[-0.03em] text-on-surface">
        See the
        <span className="block italic">whole catalogue</span>
      </h3>
      <span className="mt-8 inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.05em] text-on-surface uppercase">
        Browse everything
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-500 group-hover/all:translate-x-1 group-hover/all:-translate-y-1"
          strokeWidth={1.5}
        />
      </span>
    </Link>
  );
}
