"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { cn } from "@/lib/utils";

/**
 * Scroll-driven motion system.
 *
 * Everything here is *scrubbed*: the current scroll position determines the
 * current visual state, so scrolling up reverses the composition exactly and
 * stopping leaves it where you left it. Nothing in this file plays once.
 *
 * Two layers:
 *   - <Scene> pins a full-screen stage inside a taller scroll track and hands
 *     its 0→1 progress to descendants. That is what buys a section a real
 *     animation timeline without adding empty space.
 *   - <SceneLayer> maps a slice of that progress onto transforms. Give
 *     neighbouring layers different distances and ranges and you get depth.
 *
 * Mobile runs the SAME choreography — only pixel distances are scaled
 * (MOBILE_SCALE). Scale/rotate/opacity are viewport-independent and are not
 * damped, so the motion reads identically, just sized to the screen.
 */

// Tight enough that the mapping reads as direct control, soft enough to absorb
// wheel jitter. Not a bounce — critically damped by eye.
const SPRING = { stiffness: 190, damping: 38, mass: 0.28 } as const;

/** Phones keep every movement, at a little over half the travel. */
const MOBILE_SCALE = 0.55;

/**
 * Progress at which a `Curtain` releases and starts its wipe. Declared here
 * because `Scene` reserves the matching tail of its own track — the two are one
 * mechanism. See `Curtain` below and the overlap note in the home page.
 */
export const CURTAIN_HOLD = 0.2;

/** Matches at `md`. Starts false so SSR and phones agree on the calmer value. */
export function useDesktop() {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

// ---------------------------------------------------------------------------
// Scene — a pinned stage with its own scroll timeline
// ---------------------------------------------------------------------------

const SceneContext = createContext<MotionValue<number> | null>(null);

interface SceneProps {
  children: ReactNode;
  /**
   * Scroll track length in viewport heights. 1 = no extra timeline; 2.2 means
   * the scene stays pinned for 1.2 screens of scrolling while its animation
   * plays out. Tune per scene: more choreography → longer track.
   */
  length?: number;
  className?: string;
  /** Applied to the pinned stage (backgrounds, padding). */
  stageClassName?: string;
  /**
   * Whether a `Curtain` wipes the next section over this one. When it does, the
   * published progress reaches 1 early — at the point the wipe begins — so every
   * `SceneLayer` inside finishes before it is covered, without any of them
   * knowing the handover exists. Turn it off for a standalone scene with nothing
   * stacked after it (the products page hero), which would otherwise reserve a
   * tail it never uses.
   */
  handover?: boolean;
}

export function Scene({
  children,
  length = 2,
  className,
  stageClassName,
  handover = true,
}: SceneProps) {
  const ref = useRef<HTMLElement>(null);
  // start/start → end/end: 0 when the track's top reaches the top of the
  // viewport, 1 when its bottom does. The stage is pinned across exactly that.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  // The wipe takes the last `1 - CURTAIN_HOLD` of one viewport height, and this
  // track is `length - 1` viewport heights long — so that is the fraction of it
  // the handover claims. Publishing progress that hits 1 at the start of the
  // wipe is what keeps every layer's range honest: the ranges are written
  // against the composition, and the tail reservation stays out of their way.
  const contentEnd = handover
    ? Math.max(0.05, 1 - (1 - CURTAIN_HOLD) / (length - 1))
    : 1;
  const progress = useTransform(scrollYProgress, [0, contentEnd], [0, 1]);

  return (
    <section
      ref={ref}
      className={cn("relative", className)}
      // Rounded: 2.2 * 100 is 220.00000000000003 in binary floating point.
      style={{ height: `${Math.round(length * 100)}svh` }}
    >
      {/* The stage carries no layout of its own — each scene supplies its own
          via stageClassName, so a grid scene and a centred scene both work. */}
      <div
        className={cn(
          "sticky top-[var(--nav-h)] h-[calc(100svh_-_var(--nav-h))] overflow-hidden",
          stageClassName,
        )}
      >
        <SceneContext.Provider value={progress}>
          {children}
        </SceneContext.Provider>
      </div>
    </section>
  );
}

/** Raw 0→1 progress of the enclosing Scene. */
export function useSceneProgress(): MotionValue<number> | null {
  return useContext(SceneContext);
}

type Pair = [number, number];

interface SceneLayerProps {
  children: ReactNode;
  className?: string;
  /** Slice of scene progress this layer animates across. Default: the whole. */
  range?: Pair;
  /** px, damped on mobile. */
  y?: Pair;
  /** px, damped on mobile. */
  x?: Pair;
  /** Unitless — identical on every viewport. */
  scale?: Pair;
  /** Degrees — identical on every viewport. */
  rotate?: Pair;
  opacity?: Pair;
  as?: "div" | "span";
}

/**
 * Maps a slice of the enclosing Scene's progress onto transforms.
 *
 * Outside a Scene — and under reduced motion — it renders as a plain static
 * element with no transforms at all, i.e. fully visible. Safe to use anywhere.
 */
export function SceneLayer({
  children,
  className,
  range = [0, 1],
  y,
  x,
  scale,
  rotate,
  opacity,
  as = "div",
}: SceneLayerProps) {
  const progress = useSceneProgress();
  const fallback = useMotionValue(0);
  const shouldReduceMotion = useReducedMotion();
  const desktop = useDesktop();
  const f = desktop ? 1 : MOBILE_SCALE;

  const source = progress ?? fallback;
  // Remap the slice to 0→1 and clamp, so a layer holds its end state for the
  // rest of the scene instead of overshooting.
  const p = useTransform(source, range, [0, 1], { clamp: true });

  const my = useSpring(
    useTransform(p, [0, 1], y ? [y[0] * f, y[1] * f] : [0, 0]),
    SPRING,
  );
  const mx = useSpring(
    useTransform(p, [0, 1], x ? [x[0] * f, x[1] * f] : [0, 0]),
    SPRING,
  );
  const ms = useSpring(useTransform(p, [0, 1], scale ?? [1, 1]), SPRING);
  const mr = useSpring(useTransform(p, [0, 1], rotate ?? [0, 0]), SPRING);
  const mo = useTransform(p, [0, 1], opacity ?? [1, 1]);
  // `opacity: 0` still leaves links tabbable. A scene that has not assembled
  // yet would otherwise put invisible targets in the tab order — WCAG 2.4.11.
  const mv = useTransform(mo, (v) => (v < 0.02 ? "hidden" : "visible"));

  const Component = motion[as];

  if (shouldReduceMotion || !progress) {
    const Static = as;
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Component
      className={className}
      style={{
        y: y ? my : undefined,
        x: x ? mx : undefined,
        scale: scale ? ms : undefined,
        rotate: rotate ? mr : undefined,
        opacity: opacity ? mo : undefined,
        visibility: opacity ? mv : undefined,
      }}
    >
      {children}
    </Component>
  );
}

// ---------------------------------------------------------------------------
// Curtain — the handover between two stacked scenes
// ---------------------------------------------------------------------------

/**
 * Holds a section down at the fold while the scene above it plays, then wipes it
 * up over that scene's last `1 - hold` of progress.
 *
 * This exists because of how the home page stacks (see `features/home-page/
 * page.tsx`): each section is pulled up by one stage height so it reaches the
 * top exactly as the scene above finishes. Left in flow, that means it rises
 * *linearly across the whole scene* — half a screen covered at halfway through —
 * which cuts off content that is still arriving. The fix is to decouple travel
 * from scroll: sit still until the scene above is done, then move a full stage
 * height in a fraction of the distance.
 *
 * `hold` is when the wipe starts, in that section's own fold-to-top travel, so
 * the runway is `(1 - hold)` of one viewport height for a full stage height of
 * travel — `1 / (1 - hold)` times scroll speed. Keep that multiplier low. At
 * 4x it reads as the section being thrown at you, no matter how it is eased;
 * the scene above needs a longer track instead, so the runway can be longer.
 *
 * Whatever plays in the scene above must be **finished by `hold`** — that is the
 * contract, and the reason the staggers in Categories and Process normalise
 * against their item count instead of running off the end.
 *
 * The transform goes on an inner element, never on the measured one. Framer
 * measures the target with `getBoundingClientRect`, which *includes* our own
 * `y` — transforming the target feeds progress back into itself, and the
 * oscillation shows up as a flickering seam that judders as you scroll.
 */
/** Ease-in-out cubic. No velocity jump at the hold, soft landing at the top. */
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

export function Curtain({
  children,
  hold = CURTAIN_HOLD,
  className,
}: {
  children: ReactNode;
  hold?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  // 0 → 1 as this section's own top edge travels from the fold to the viewport
  // top. That is one viewport height of scroll, whatever the scene above is.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start start"],
  });

  // svh can't be interpolated, and the offset is a stage height, so read it in
  // px. Height-only viewport changes (mobile toolbars) need the resize listener.
  const [vh, setVh] = useState(0);
  useEffect(() => {
    const measure = () => setVh(window.innerHeight);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Cancels the natural rise up to `hold`, then releases it. The section's own
  // flow already moves it 100svh across this range; adding back `hold * vh` at
  // the breakpoint is what pins it to the fold until then. The first segment is
  // linear because it is cancelling linear motion — only the release is eased.
  const y = useTransform(scrollYProgress, [0, hold, 1], [0, hold * vh, 0], {
    ease: [(t) => t, easeInOutCubic],
  });

  if (shouldReduceMotion) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }}>{children}</motion.div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Element-crossing primitives — for content that is not inside a pinned Scene
// ---------------------------------------------------------------------------

/** 0 → 1 as the element crosses the viewport, bottom edge to top edge. */
function useTravel(ref: React.RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  return scrollYProgress;
}

interface ParallaxProps {
  children: ReactNode;
  className?: string;
  /** Total vertical travel in px across the crossing. Negative = outruns. */
  distance?: number;
  rotate?: number;
}

export function Parallax({
  children,
  className,
  distance = 60,
  rotate = 0,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const desktop = useDesktop();
  const progress = useTravel(ref);
  const f = desktop ? 1 : MOBILE_SCALE;

  const y = useSpring(
    useTransform(progress, [0, 1], [distance * f, -distance * f]),
    SPRING,
  );
  const r = useSpring(
    useTransform(progress, [0, 1], [rotate * f, -rotate * f]),
    SPRING,
  );

  if (shouldReduceMotion) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, rotate: rotate ? r : undefined }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Horizontal travel tied to scroll. ALWAYS place inside an `overflow-hidden`
 * parent — this is the one primitive that can cause horizontal overflow.
 */
export function Drift({
  children,
  className,
  distance = 120,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const desktop = useDesktop();
  const progress = useTravel(ref);
  const f = desktop ? 1 : MOBILE_SCALE;

  const x = useSpring(
    useTransform(progress, [0, 1], [distance * f, -distance * f]),
    SPRING,
  );

  if (shouldReduceMotion) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ x }}>{children}</motion.div>
    </div>
  );
}

/**
 * Scrubbed entrance. Replaces the old play-once reveal: opacity and lift are
 * driven by how far the element has crossed the lower viewport, so scrolling
 * back up un-reveals it. `index` staggers the start so siblings never move as
 * one block.
 */
export function ScrubIn({
  children,
  className,
  index = 0,
  y = 48,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  index?: number;
  y?: number;
  as?: "div" | "li";
}) {
  // Widened: this component renders as div or li, so the ref must satisfy both.
  const ref = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const desktop = useDesktop();
  const { scrollYProgress } = useScroll({
    target: ref,
    // Enters at the bottom edge, resolved by the time it is 65% up the screen.
    offset: ["start end", "start 65%"],
  });
  const f = desktop ? 1 : MOBILE_SCALE;

  const start = Math.min(0.06 * index, 0.3);
  const p = useTransform(
    scrollYProgress,
    [start, Math.min(start + 0.7, 1)],
    [0, 1],
    {
      clamp: true,
    },
  );
  const my = useSpring(useTransform(p, [0, 1], [y * f, 0]), SPRING);
  const mo = useTransform(p, [0, 1], [0, 1]);
  // Same reason as SceneLayer: keep un-revealed cards out of the tab order.
  const mv = useTransform(mo, (v) => (v < 0.02 ? "hidden" : "visible"));

  const Component = motion[as];
  const Static = as;

  if (shouldReduceMotion) {
    return <Static className={className}>{children}</Static>;
  }

  return (
    <Component
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>}
      className={className}
      style={{ y: my, opacity: mo, visibility: mv }}
    >
      {children}
    </Component>
  );
}

/**
 * Display-type line that slides out of its own mask as you scroll into it, and
 * back in as you scroll away. The scrubbed replacement for the old MaskLine.
 */
export function ScrubLine({
  children,
  className,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 60%"],
  });

  const start = Math.min(0.05 * index, 0.35);
  const p = useTransform(
    scrollYProgress,
    [start, Math.min(start + 0.65, 1)],
    [0, 1],
    { clamp: true },
  );
  const y = useSpring(useTransform(p, [0, 1], ["115%", "0%"]), SPRING);

  if (shouldReduceMotion) {
    return <span className={cn("block", className)}>{children}</span>;
  }

  return (
    <span ref={ref} className="block overflow-hidden pb-[0.14em]">
      <motion.span className={cn("block", className)} style={{ y }}>
        {children}
      </motion.span>
    </span>
  );
}

// ---------------------------------------------------------------------------

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Percent of its own height the image travels. Kept under the 12% bleed. */
  shift?: number;
  /** Scale at the start of the crossing, settling to 1 at the midpoint. */
  zoom?: number;
  /**
   * Conditions the image to carry text.
   *
   * `bottom` — gradient anchored to the lower edge, for a caption sitting in
   * the image. `full` — even tint, for text that can land anywhere.
   *
   * Text on top must use `text-inverse-on-surface`; the scrim is built from
   * `inverse-surface`, so the pair is the same one the dark scene uses and the
   * contrast holds no matter what the photograph is doing underneath.
   */
  scrim?: "bottom" | "full";
}

/**
 * Image that drifts inside its own frame and scales across the crossing.
 *
 * The inner layer is inset by -12% vertically so there is always bleed to
 * travel into; `shift` is capped below that so a gap can never appear.
 */
export function ParallaxImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  shift = 8,
  zoom = 1.08,
  scrim,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const desktop = useDesktop();
  const progress = useTravel(ref);

  const travel = Math.min(shift, 9) * (desktop ? 1 : MOBILE_SCALE);
  const y = useSpring(
    useTransform(progress, [0, 1], [`${-travel}%`, `${travel}%`]),
    SPRING,
  );
  // Fully scrubbed both ways: zoomed on entry, settled mid-crossing, zoomed
  // again on exit — so scrolling back up rewinds it instead of holding.
  const scale = useSpring(
    useTransform(progress, [0, 0.5, 1], [zoom, 1, zoom]),
    SPRING,
  );

  return (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden bg-surface-container-low",
        className,
      )}
    >
      <motion.div
        className="absolute inset-x-0 -inset-y-[12%]"
        style={shouldReduceMotion ? undefined : { y, scale }}
      >
        <Image
          src={src}
          alt={alt}
          fill
          // A hair of desaturation pulls photography toward the archival-paper
          // palette instead of sitting on top of it as raw colour.
          className="object-cover saturate-[0.94] contrast-[1.03]"
          sizes={sizes}
          priority={priority}
        />
      </motion.div>

      {scrim && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0",
            scrim === "bottom"
              ? "bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/25 via-45% to-transparent"
              : "bg-inverse-surface/45",
          )}
        />
      )}
    </div>
  );
}
