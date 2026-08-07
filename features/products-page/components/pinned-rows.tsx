"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "framer-motion";
import { useSceneProgress } from "@/components/shared/scroll";
import { cn } from "@/lib/utils";

/**
 * The rows viewport inside the catalogue's pinned stage.
 *
 * The grid is rendered in full and translated upward inside a fixed frame, so
 * scrolling walks row to row while the filters, the count and the pager stay put.
 * Travel is **measured** rather than derived from the row count: `Scene`'s length
 * only sets the pace, and mapping the scene's 0→1 onto the measured distance is
 * what guarantees the last row lands exactly as the scene ends, at any breakpoint
 * and whatever the card heights come out as.
 *
 * Two things not to reach for in here. `Drift`/`ScrubIn` are element-crossing
 * primitives — inside a pinned stage their progress never advances, so they
 * freeze at their start state; anything scrubbed on this stage uses `SceneLayer`
 * or reads `useSceneProgress` directly, as this does. And the strip is not a
 * `useScroll` target, which is what makes it safe to transform.
 */
export default function PinnedRows({
  children,
  rows,
}: {
  children: ReactNode;
  /** Row count, for the readout. Layout does not depend on it. */
  rows: number;
}) {
  const progress = useSceneProgress();
  const idle = useMotionValue(0);
  const source = progress ?? idle;

  const frameRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
  const [row, setRow] = useState(0);

  useEffect(() => {
    const frame = frameRef.current;
    const strip = stripRef.current;
    if (!frame || !strip) return;

    const measure = () =>
      setTravel(Math.max(0, strip.scrollHeight - frame.clientHeight));
    measure();

    // Both boxes: the strip changes with the cards, the frame with the viewport.
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(strip);
    return () => observer.disconnect();
  }, [children]);

  const y = useTransform(source, [0, 1], [0, -travel]);

  // Only re-renders when the row index actually changes, not per frame.
  useMotionValueEvent(source, "change", (v) => {
    const next = Math.min(rows - 1, Math.max(0, Math.floor(v * rows)));
    setRow((prev) => (prev === next ? prev : next));
  });

  const stepped = rows > 1 && travel > 0;

  return (
    <>
      <div ref={frameRef} className="relative min-h-0 flex-1 overflow-hidden">
        <motion.div
          ref={stripRef}
          style={{ y }}
          className="will-change-transform"
        >
          {children}
        </motion.div>
      </div>

      {stepped && (
        /* Segmented rule, not dots — radius caps at 4px on this site and pills
           are avoided, so position reads as a measured bar. */
        <div className="mt-6 flex items-center gap-4 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums">
          <span>
            Row {row + 1} / {rows}
          </span>
          <span aria-hidden className="flex items-center gap-1.5">
            {Array.from({ length: rows }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-px transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
                  i === row ? "w-8 bg-primary" : "w-4 bg-outline-variant",
                )}
              />
            ))}
          </span>
        </div>
      )}
    </>
  );
}
