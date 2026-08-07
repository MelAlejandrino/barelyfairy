"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  CURTAIN_HOLD,
  Scene,
  SceneLayer,
  useSceneProgress,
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

/**
 * (03). The catalogue teaser — a shelf that scrubs sideways as you scroll past.
 *
 * This was a GSAP `HorizontalTrack`: ScrollTrigger `pin: true` plus a scrubbed
 * timeline. It lagged badly, and the pin was the reason — ScrollTrigger's pin
 * injects a spacer and rewrites layout around it, and its own scrub easing sat
 * on top of Lenis's. The sideways travel was never the expensive part.
 *
 * So the choreography is unchanged and the mechanism is the site's own `Scene`:
 * CSS `position: sticky` for the pin (no spacer, no layout rewrite) and one
 * Framer transform on the shared rAF loop. Same as the other five scenes.
 *
 * Phones get the same thing. That is a reversal, asked for directly: the row
 * used to be a native swipe carousel under `md`, on the reasoning that turning
 * vertical scroll sideways fights the gesture a phone already has. Under
 * `prefers-reduced-motion` it still is — that setting is specifically about not
 * taking the scroller over.
 */
export default function SelectedWork({ items }: { items: WorkItem[] }) {
  if (items.length === 0) return null;

  return (
    // bg-surface, not transparent: this section is pulled up over FullBleed's
    // image and would otherwise let it show through behind the heading.
    // The heading lives *inside* the stage, not above it. Out here it sat between
    // FullBleed's stage and this one's, so the one-stage overlap was spent
    // covering the heading instead of the stage — a screen of near-empty paper
    // between the two scenes. This section's top edge and its stage's top edge
    // have to be the same edge for the handover arithmetic to hold.
    <section id="work" className="relative scroll-mt-20 bg-surface">
      <Shelf items={items} />
    </section>
  );
}

/** Scrubbed side-scroll; native swipe row under `prefers-reduced-motion`. */
function Shelf({ items }: { items: WorkItem[] }) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Starts at the floor, not 1 — the pre-measurement render already has
  // Categories pulled up over this section, and a short track would let it cover
  // the stage from the first frame.
  const [{ travel, length }, setMetrics] = useState({ travel: 0, length: 2.5 });

  // Measured, not derived from the slides' vw widths — the row picks up padding
  // and gaps too, and a hand-kept formula drifts the moment either changes.
  // ResizeObserver catches width changes; the resize listener catches a viewport
  // that only got shorter, which changes the track length but not the row.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const distance = Math.max(0, el.scrollWidth - window.innerWidth);
      const vh = window.innerHeight;
      // The track carries the row's travel *plus* room for Categories' Curtain
      // to wipe over this section. Scene reserves that tail from the progress it
      // publishes, so the row still maps across a plain 0→1 below.
      const track = distance + (1 - CURTAIN_HOLD) * vh;
      setMetrics({
        travel: distance,
        // 1:1 — a pixel of page scroll is a pixel of sideways travel, so the
        // pace stays the same whether there are three pieces or ten. Capped at
        // 6 screens so a long catalogue can't hold the page hostage; past that
        // the row just moves faster than the scroll. Floored at 2.5 to match the
        // fixed scenes — enough track for the composition and the handover.
        length: Math.min(6, Math.max(2.5, 1 + track / vh)),
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // `pinned` decides how a card gets its height: on the pinned stage it fills
  // the space the stage leaves, in the swipe row it is width-driven.
  const slides = (pinned: boolean) => (
    <>
      {items.map((item, i) => (
        <WorkSlide key={item._id} item={item} index={i} pinned={pinned} />
      ))}
      <CatalogueSlide count={items.length} />
    </>
  );

  if (shouldReduceMotion) {
    return (
      <>
        <Heading />
        <div
          ref={ref}
          className="no-scrollbar flex snap-x snap-mandatory items-stretch gap-6 overflow-x-auto px-6 pb-16 md:gap-[3vw] md:px-[4vw]"
        >
          {slides(false)}
        </div>
      </>
    );
  }

  return (
    <Scene length={length} stageClassName="flex flex-col bg-surface">
      <Heading />
      <Track rowRef={ref} travel={travel}>
        {slides(true)}
      </Track>
    </Scene>
  );
}

/**
 * Reveals on scene progress, so the lines slide up out of their masks over the
 * first stretch of the row's sideways travel — scrubbed, reversible, on the same
 * clock as the cards.
 *
 * Two things this must not go back to. `ScrubIn`/`ScrubLine` (element-crossing)
 * freeze the instant the stage pins, so the reveal stopped part-way and stayed
 * there for good — that was the original bug. And the offsets have to clear the
 * mask: `[0.14em]` of descender padding on top of the line box means ~83px here,
 * so a 34px offset leaves the glyph tops showing and the type looks like it is
 * sneaking up rather than arriving.
 *
 * No branch for the reduced-motion path: a SceneLayer with no Scene above it
 * renders as plain static markup, so the same component works in both.
 */
function Heading() {
  const line = "block font-serif tracking-[-0.03em] text-on-surface";

  return (
    <div className="mx-auto w-full max-w-7xl shrink-0 px-6 pt-[6svh] pb-[3svh]">
      <SceneLayer
        range={[0, 0.14]}
        y={[30, 0]}
        opacity={[0, 1]}
        className="mb-6"
      >
        <p className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
          (03) — Selected pieces
        </p>
      </SceneLayer>
      <h2 className="text-[clamp(2.25rem,6.5vw,5rem)] leading-[0.9]">
        <span className="block overflow-hidden pb-[0.14em]">
          <SceneLayer
            as="span"
            range={[0.04, 0.3]}
            y={[110, 0]}
            className={line}
          >
            Recent
          </SceneLayer>
        </span>
        <span className="block overflow-hidden pb-[0.14em]">
          <SceneLayer
            as="span"
            range={[0.1, 0.4]}
            y={[110, 0]}
            className={cn(line, "pl-[10vw] italic")}
          >
            work
          </SceneLayer>
        </span>
      </h2>
    </div>
  );
}

function Track({
  children,
  rowRef: ref,
  travel,
}: {
  children: ReactNode;
  rowRef: React.RefObject<HTMLDivElement | null>;
  travel: number;
}) {
  const progress = useSceneProgress();
  // useTransform needs a MotionValue on every render; outside a Scene there is
  // no progress to read, so the row simply sits at 0.
  const idle = useMotionValue(0);

  // Tabbing to a slide that is still off-stage would focus something invisible:
  // the row is transformed, so the browser cannot scroll it into view on its
  // own (WCAG 2.4.11). Map the slide's offset back onto page scroll instead.
  useEffect(() => {
    const el = ref.current;
    // The Scene's own <section> — its height is the scroll range that maps to
    // 0→1 progress, per Scene's ["start start", "end end"] offsets.
    const track = el?.closest("section");
    if (!el || !track || travel <= 0) return;

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      const slide = Array.from(el.children).find((child) =>
        target ? child.contains(target) : false,
      ) as HTMLElement | undefined;
      if (!slide) return;

      const p = Math.min(1, Math.max(0, slide.offsetLeft / travel));
      // `offsetHeight` is the whole track, including the tail Scene reserves for
      // the handover; the row only occupies the part before it.
      const content = travel / (travel + (1 - CURTAIN_HOLD) * window.innerHeight);
      const top =
        track.offsetTop +
        p * content * (track.offsetHeight - window.innerHeight);
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(top, { duration: 0.6 });
      else window.scrollTo({ top, behavior: "auto" });
    };

    el.addEventListener("focusin", onFocusIn);
    return () => el.removeEventListener("focusin", onFocusIn);
  }, [ref, travel]);

  const x = useTransform(progress ?? idle, [0, 1], [0, -travel]);

  return (
    <>
      <motion.div
        ref={ref}
        style={{ x }}
        className="flex min-h-0 flex-1 items-stretch gap-6 px-6 pb-14 will-change-transform md:gap-[3vw] md:px-[4vw]"
      >
        {children}
      </motion.div>

      {/* Sticky pinning takes the scrollbar away as a position cue, same as the
          old pin did. Without a readout the section reads as "the page froze". */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 bottom-6 h-px bg-outline-variant md:inset-x-[4vw]"
      >
        <motion.div
          style={{ scaleX: progress ?? idle }}
          className="h-full origin-left bg-primary"
        />
      </div>
    </>
  );
}

function WorkSlide({
  item,
  index,
  pinned,
}: {
  item: WorkItem;
  index: number;
  pinned: boolean;
}) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/products/${item.slug}`}
      className="group/work flex w-[78vw] shrink-0 snap-center flex-col md:w-[42vw]"
    >
      <div className="mb-4 flex items-center gap-4 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
        <span className="tabular-nums">{number}</span>
        {item.category && <span>{item.category}</span>}
      </div>

      <div
        className={cn(
          "relative w-full overflow-hidden bg-surface-container-low",
          // On the pinned stage the image takes the height that's left, so it
          // can never overrun the progress rule at the bottom. In the swipe row
          // there is no stage height to divide up, so it is width-driven.
          pinned ? "min-h-0 flex-1" : "aspect-[4/5]",
        )}
      >
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          // ponytail: no saturate/contrast grade here, unlike the static images
          // in Hero and FullBleed — this one rides a transformed row, and a
          // filter on a moving layer re-rasterizes it every frame.
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/work:scale-[1.04]"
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
