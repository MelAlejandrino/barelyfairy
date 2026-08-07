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
 * The one thing GSAP does that Framer Motion cannot.
 *
 * Everything else on this site stays on Framer (`scroll.tsx`) — one scroll
 * system is the point, and duplicating Parallax/ScrubIn here would just mean
 * two ways to do the same thing. This file exists for exactly one effect:
 *
 *   - <SplitLine>  per-character reveal. Needs the DOM split into glyph spans;
 *                  Framer has no equivalent and hand-rolling it breaks
 *                  ligatures, kerning and screen readers.
 *
 * There was also a <HorizontalTrack> that pinned the SelectedWork section and
 * scrubbed it sideways. It was removed: ScrollTrigger's pin injects a spacer and
 * rewrites layout around it, and its scrub easing stacked on Lenis's, which made
 * that section lag. The same choreography now runs on `Scene` (CSS sticky) with
 * one Framer transform. Pinning belongs there, not here.
 *
 * Renders static under `prefers-reduced-motion`, same contract as `scroll.tsx`.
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

