"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ElementType,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

import { cn } from "@/lib/utils";

/**
 * The two things GSAP does that Framer Motion cannot.
 *
 * Everything else on this site stays on Framer (`scroll.tsx`) — one scroll
 * system is the point, and duplicating Parallax/ScrubIn here would just mean
 * two ways to do the same thing. This file exists for exactly two effects:
 *
 *   - <SplitLine>     per-character reveal. Needs the DOM split into glyph
 *                     spans; Framer has no equivalent and hand-rolling it
 *                     breaks ligatures, kerning and screen readers.
 *   - <HorizontalTrack>  real pinning with a scrubbed horizontal timeline.
 *                     Framer's sticky-based Scene can fake pinning but not the
 *                     resize-safe `end: () => +=distance` recalculation that
 *                     makes a side-scroll gallery hold up.
 *
 * Both render static under `prefers-reduced-motion`, same contract as
 * `scroll.tsx`.
 */

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText);
}

// GSAP mutates layout in these effects, so they must run before paint. The
// ternary is the standard dodge for React's SSR useLayoutEffect warning.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lenis owns the rAF loop; ScrollTrigger runs its own. Without this they can
 * read the scroll position a frame apart, which shows up as pinned content
 * jittering against the page. One listener, bound once per session.
 */
let bridged = false;
function bridgeLenis() {
  if (bridged) return;
  const lenis = window.__lenis;
  if (!lenis) return; // reduced motion — Lenis never started, nothing to sync
  lenis.on("scroll", ScrollTrigger.update);
  bridged = true;
}

/** Scroll the page through Lenis when it is running, natively when it isn't. */
function scrollWindowTo(y: number) {
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(y, { duration: 0.6 });
  else window.scrollTo({ top: y, behavior: "auto" });
}

// ---------------------------------------------------------------------------
// SplitLine — per-character display type
// ---------------------------------------------------------------------------

interface SplitLineProps {
  children: ReactNode;
  className?: string;
  /** Seconds before the reveal starts. Only meaningful for mount plays. */
  delay?: number;
  /**
   * Fire when the line scrolls into view instead of on mount. Use for anything
   * below the fold — a mount play there finishes before it is ever seen.
   */
  inView?: boolean;
  as?: ElementType;
}

/**
 * Display line whose glyphs rise out of a per-line mask, staggered.
 *
 * The split waits on `document.fonts.ready` — splitting against the fallback
 * face measures the wrong glyph boxes and the line re-flows mid-animation.
 */
export function SplitLine({
  children,
  className,
  delay = 0,
  inView = false,
  as: Tag = "span",
}: SplitLineProps) {
  const ref = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    bridgeLenis();

    // Hide before the split so the un-animated text never flashes while the
    // webfont is still loading.
    gsap.set(el, { autoAlpha: 0 });

    let split: SplitText | undefined;
    let cancelled = false;

    document.fonts.ready.then(() => {
      if (cancelled || !ref.current) return;

      split = SplitText.create(ref.current, {
        type: "chars,lines",
        // `mask: "lines"` wraps each line in its own overflow-clip box, so a
        // glyph translated below the baseline is clipped by its line, not by an
        // ancestor that would also clip descenders.
        mask: "lines",
        // SplitText derives the mask's class from the line's, so this names
        // `.split-line-mask` — see globals.css, which restores the descender
        // room the clip would otherwise take.
        linesClass: "split-line",
        // Splitting hides the source text from AT; this keeps the line readable.
        aria: "auto",
      });

      gsap.set(ref.current, { autoAlpha: 1 });
      gsap.from(split.chars, {
        yPercent: 115,
        duration: 0.85,
        ease: "power3.out",
        stagger: 0.016,
        delay,
        scrollTrigger: inView
          ? { trigger: ref.current, start: "top 88%", once: true }
          : undefined,
      });
    });

    return () => {
      cancelled = true;
      split?.revert();
      gsap.set(el, { clearProps: "visibility,opacity" });
    };
  }, [delay, inView]);

  return (
    <Tag ref={ref} className={cn("block", className)}>
      {children}
    </Tag>
  );
}

// ---------------------------------------------------------------------------
// HorizontalTrack — pinned side-scroll
// ---------------------------------------------------------------------------

interface HorizontalTrackProps {
  children: ReactNode;
  className?: string;
  /** Applied to the flex row that actually travels. */
  trackClassName?: string;
}

/**
 * Pins its section and converts vertical scroll into horizontal travel.
 *
 * Desktop only, and deliberately so — hijacking scroll direction on a phone
 * fights the gesture the user already knows. Under `md` the same markup is a
 * native scroll-snap carousel, which is both cheaper and better there.
 *
 * Direct children are the slides; give them a fixed width.
 */
export function HorizontalTrack({
  children,
  className,
  trackClassName,
}: HorizontalTrackProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(min-width: 768px)").matches) return;

    bridgeLenis();

    // Read fresh every time: `invalidateOnRefresh` re-runs these on resize, so
    // the pin length always matches the current content width.
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          // Matches the sticky navbar offset, same as Scene's top-[var(--nav-h)].
          start: "top 3.75rem",
          end: () => `+=${distance()}`,
          pin: true,
          pinSpacing: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Pinning takes the scrollbar away as a position cue. Without some
          // readout, a side-scroll section reads as "the page has frozen".
          onUpdate: (self) => {
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });
    }, section);

    // Tabbing to a slide that is scrolled off-stage would otherwise focus
    // something invisible — the pin means the page cannot scroll it into view
    // on its own. Map the slide's horizontal offset back onto page scroll.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const slide = Array.from(track.children).find((child) =>
        child.contains(target),
      ) as HTMLElement | undefined;
      if (!slide) return;

      const travel = distance();
      const trigger = ScrollTrigger.getAll().find((t) => t.trigger === section);
      if (!trigger || travel <= 0) return;

      const progress = Math.min(1, Math.max(0, slide.offsetLeft / travel));
      scrollWindowTo(trigger.start + progress * (trigger.end - trigger.start));
    };

    track.addEventListener("focusin", onFocusIn);
    return () => {
      track.removeEventListener("focusin", onFocusIn);
      ctx.revert();
    };
  }, []);

  return (
    <div ref={sectionRef} className={cn("relative overflow-hidden", className)}>
      <div
        ref={trackRef}
        className={cn(
          // Under md this is a real scroller; at md and up GSAP translates it
          // and the overflow must be visible or the transform gets clipped.
          "no-scrollbar flex snap-x snap-mandatory overflow-x-auto md:overflow-x-visible",
          trackClassName,
        )}
      >
        {children}
      </div>

      {/* Desktop only — under md the native scroller keeps its own affordances. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-6 bottom-6 hidden h-px bg-outline-variant md:block"
      >
        <div
          ref={barRef}
          className="h-full origin-left scale-x-0 bg-primary"
        />
      </div>
    </div>
  );
}
