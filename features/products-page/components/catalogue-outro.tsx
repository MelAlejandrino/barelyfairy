"use client";

import { ArrowUpRight } from "lucide-react";
import { Scene, SceneLayer } from "@/components/shared/scroll";
import { FB_LINK } from "@/lib/constant";

/**
 * The catalogue's closing band.
 *
 * The page needed this for two reasons, both of them stated in CLAUDE.md. Tonal
 * contrast is load-bearing — an all-parchment page reads flat no matter how large
 * the type is — and the catalogue ran masthead to footer on a single surface. And
 * it ended on pagination, so the last thing a visitor who found nothing saw was a
 * disabled Next button. A green band closes the page and gives that visitor
 * somewhere to go.
 *
 * Built from the home page's own primitives, at the home page's scale: a pinned
 * `Scene`, masked display lines revealed on scene progress, drifting oversized
 * type at 6%. `handover={false}` because nothing is stacked over it — the footer
 * follows in normal flow.
 */
export default function CatalogueOutro() {
  return (
    <Scene
      length={2}
      handover={false}
      stageClassName="flex flex-col justify-center overflow-hidden bg-primary px-6 text-on-primary"
    >
      {/* Decorative, and the offsets are large enough to stay off the type. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-[6%] z-0 overflow-hidden select-none"
      >
        <SceneLayer x={[200, -200]} className="w-max">
          <span className="block font-serif text-[20vw] leading-none whitespace-nowrap text-on-primary/[0.06]">
            one at a time · one at a time ·
          </span>
        </SceneLayer>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <h2 className="font-serif text-[clamp(2.5rem,9vw,6rem)] leading-[0.92] tracking-[-0.03em]">
          {/* y clears the mask at the largest clamp step — 6rem at 0.92 plus the
              0.14em padding is ~102px, so 150 leaves room rather than showing
              the tops of the glyphs. */}
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer as="span" range={[0.04, 0.3]} y={[150, 0]} className="block">
              Not seeing
            </SceneLayer>
          </span>
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer
              as="span"
              range={[0.12, 0.4]}
              y={[150, 0]}
              className="block pl-[8vw] italic"
            >
              your piece?
            </SceneLayer>
          </span>
        </h2>

        <SceneLayer range={[0.34, 0.62]} y={[60, 0]} opacity={[0, 1]} className="mt-10">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md leading-relaxed text-on-primary/70">
              Custom is normal here. Tell me the colours, the size, or just the
              occasion, and I&apos;ll work out the rest with you.
            </p>
            <a
              href={FB_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group/ask inline-flex w-fit items-baseline gap-4 font-serif text-2xl tracking-[-0.01em] md:text-4xl"
            >
              <span className="relative">
                Ask for something made
                <span className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/ask:scale-x-100" />
              </span>
              <ArrowUpRight
                className="h-6 w-6 shrink-0 transition-transform duration-500 group-hover/ask:translate-x-1 group-hover/ask:-translate-y-1 md:h-8 md:w-8"
                strokeWidth={1}
              />
            </a>
          </div>
        </SceneLayer>
      </div>
    </Scene>
  );
}
