"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Scene, SceneLayer, useDesktop } from "@/components/shared/scroll";

export interface CategorySummary {
  _id: string;
  title: string;
  slug: string;
  count: number;
  imageUrl?: string;
}

/** Scene progress by which the last row must have finished arriving. Stay under
 *  the next section's `CURTAIN_HOLD` or the tail row gets wiped over. */
const ROWS_DONE_BY = 0.7;
/** When the first row starts. The heading assembles before this. */
const ROW_START = 0.2;
/** How much progress one row takes to travel in. */
const ROW_REVEAL = 0.2;

export default function Categories({
  categories,
}: {
  categories: CategorySummary[];
}) {
  const [active, setActive] = useState<CategorySummary | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  // Whether the pointer has been placed yet this visit. Without this the
  // spring starts at (0,0) and the first hover flies the preview in from the
  // section's top-left corner.
  const placed = useRef(false);
  const desktop = useDesktop();
  const shouldReduceMotion = useReducedMotion();

  // Cursor-tracked preview. Springed so it trails the pointer instead of
  // snapping to it — the lag is what makes it feel physical.
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const px = useSpring(x, { stiffness: 220, damping: 28, mass: 0.5 });
  const py = useSpring(y, { stiffness: 220, damping: 28, mass: 0.5 });

  const preview = desktop && !shouldReduceMotion;

  if (categories.length === 0) return null;

  // The rows must all be in before the next section's Curtain starts its wipe,
  // so the stagger is normalised against the row count rather than fixed — six
  // categories used to push the last row's arrival past 0.99, where it was still
  // fading in as Process slid over it.
  const step =
    categories.length > 1
      ? (ROWS_DONE_BY - ROW_REVEAL - ROW_START) / (categories.length - 1)
      : 0;

  return (
    <Scene
      length={2.5}
      className="scroll-mt-20"
      stageClassName="flex items-center bg-surface px-6"
    >
      <div
        ref={ref}
        id="make"
        onMouseMove={(e) => {
          if (!preview) return;
          const box = ref.current?.getBoundingClientRect();
          if (!box) return;
          const nx = e.clientX - box.left;
          const ny = e.clientY - box.top;
          if (!placed.current) {
            // Teleport the spring to the cursor before the first reveal.
            px.jump(nx);
            py.jump(ny);
            placed.current = true;
          }
          x.set(nx);
          y.set(ny);
        }}
        onMouseLeave={() => {
          setActive(null);
          placed.current = false;
        }}
        className="relative flex h-full w-full flex-col justify-center"
      >
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <div className="mb-20 flex flex-wrap items-end justify-between gap-6">
            <div>
              <SceneLayer
                range={[0, 0.12]}
                y={[40, 0]}
                opacity={[0, 1]}
                className="mb-8"
              >
                <p className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
                  (04) — What I make
                </p>
              </SceneLayer>
              <h2 className="font-serif text-[clamp(2.5rem,8vw,6rem)] leading-[0.9] tracking-[-0.03em] text-on-surface">
                <span className="block overflow-hidden pb-[0.14em]">
                  <SceneLayer
                    as="span"
                    range={[0.03, 0.15]}
                    y={[140, 0]}
                    className="block"
                  >
                    Three kinds
                  </SceneLayer>
                </span>
                <span className="block overflow-hidden pb-[0.14em]">
                  <SceneLayer
                    as="span"
                    range={[0.06, 0.18]}
                    y={[140, 0]}
                    className="block italic"
                  >
                    of thing
                  </SceneLayer>
                </span>
              </h2>
            </div>
            <SceneLayer range={[0.09, 0.2]} y={[50, 0]} opacity={[0, 1]}>
              <p className="max-w-xs leading-relaxed text-on-surface-variant">
                Pick a family and I&apos;ll show you everything in it.
              </p>
            </SceneLayer>
          </div>

          {/* Editorial index — each row is a composition, not a card */}
          <ul className="border-t border-outline-variant">
            {categories.map((cat, i) => (
              <SceneLayer
                key={cat._id}
                as="div"
                range={[ROW_START + i * step, ROW_START + i * step + ROW_REVEAL]}
                y={[64, 0]}
                opacity={[0, 1]}
              >
                <li className="border-b border-outline-variant">
                  <Link
                    href={`/products?category=${cat.slug}`}
                    onMouseEnter={() => setActive(cat)}
                    onFocus={() => setActive(cat)}
                    className="group/row relative flex items-baseline gap-6 overflow-hidden py-8 md:gap-12 md:py-14"
                  >
                    <span className="w-8 shrink-0 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <h3 className="flex-1 font-serif text-[clamp(1.75rem,5.5vw,4.25rem)] leading-none tracking-[-0.02em] text-on-surface transition-[transform,color] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/row:translate-x-4 group-hover/row:text-primary-container">
                      {cat.title}
                    </h3>

                    <span className="hidden font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums sm:inline">
                      {cat.count} {cat.count === 1 ? "piece" : "pieces"}
                    </span>

                    <ArrowRight
                      className="h-5 w-5 shrink-0 -translate-x-2 text-on-surface-variant opacity-0 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/row:translate-x-0 group-hover/row:text-primary-container group-hover/row:opacity-100"
                      strokeWidth={1.5}
                    />

                    <span className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-primary-container transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/row:scale-x-100" />
                  </Link>
                </li>
              </SceneLayer>
            ))}
          </ul>
        </div>

        {/* Preview that trails the cursor.
          Every image is mounted once and crossfaded by opacity. Keying an
          AnimatePresence on the active category made row-to-row moves overlap
          an exit and an enter, which read as a flicker/jump mid-transition. */}
        {preview && (
          <motion.div
            aria-hidden
            style={{ x: px, y: py }}
            className="pointer-events-none absolute top-0 left-0 z-20 -mt-[11rem] -ml-[7rem]"
          >
            <motion.div
              animate={{
                opacity: active ? 1 : 0,
                scale: active ? 1 : 0.94,
                rotate: active ? -2 : -4,
              }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="relative h-[22rem] w-[14rem] overflow-hidden rounded-sm bg-surface-container-low"
            >
              {categories.map((cat) =>
                cat.imageUrl ? (
                  <motion.div
                    key={cat._id}
                    animate={{ opacity: active?._id === cat._id ? 1 : 0 }}
                    transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={cat.imageUrl}
                      alt=""
                      fill
                      className="object-cover"
                      sizes="224px"
                    />
                  </motion.div>
                ) : null,
              )}
            </motion.div>
          </motion.div>
        )}

        <SceneLayer
          x={[240, -240]}
          className="pointer-events-none absolute right-0 bottom-4 z-0 select-none"
        >
          <span
            aria-hidden
            className="block font-serif text-[30vw] leading-none whitespace-nowrap text-on-surface/[0.07] md:text-[16vw]"
          >
            crochet · crochet ·
          </span>
        </SceneLayer>
      </div>
    </Scene>
  );
}
