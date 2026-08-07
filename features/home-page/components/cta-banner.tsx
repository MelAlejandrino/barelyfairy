"use client";

import { ArrowUpRight } from "lucide-react";
import { Scene, SceneLayer } from "@/components/shared/scroll";
import { FB_LINK, madeWith } from "@/lib/constant";

const TICKER = [
  "made to order",
  "custom requests welcome",
  "shipped from the Philippines",
  "one at a time",
];

/**
 * (06). Pinned for 2 screens. The closing statement assembles from the bottom
 * up as the track is consumed, and disassembles on the way back.
 */
export default function CtaBanner() {
  return (
    <Scene
      // Nothing is stacked over this one — the footer follows it in normal flow,
      // outside <main>. `handover` would reserve the tail of the track for a wipe
      // that never comes, which left most of a screen of scrolling where the
      // composition just sat there finished. That dead scroll read as the end of
      // the page, so the footer went unnoticed. Shorter track, no reservation.
      length={2}
      handover={false}
      stageClassName="flex flex-col justify-between overflow-hidden bg-primary px-6 py-16 text-on-primary"
    >
      <SceneLayer range={[0, 0.15]} y={[30, 0]} opacity={[0, 1]}>
        <p className="mx-auto w-full max-w-7xl font-mono text-[11px] tracking-[0.05em] text-on-primary/60 uppercase">
          (06) — Say hello
        </p>
      </SceneLayer>

      <div className="mx-auto w-full max-w-7xl">
        <h2 className="font-serif text-[clamp(3rem,12vw,10rem)] leading-[0.88] tracking-[-0.03em]">
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer
              as="span"
              range={[0.06, 0.3]}
              y={[190, 0]}
              className="block"
            >
              Come
            </SceneLayer>
          </span>
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer
              as="span"
              range={[0.14, 0.38]}
              y={[190, 0]}
              className="block pl-[10vw] italic"
            >
              say hi
            </SceneLayer>
          </span>
        </h2>

        <SceneLayer
          range={[0.32, 0.6]}
          y={[70, 0]}
          opacity={[0, 1]}
          className="mt-12"
        >
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md leading-relaxed text-on-primary/70">
              Orders, custom requests, and half-finished progress shots all live
              on the page. I answer everything myself.
            </p>
            <a
              href={FB_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="group/hi inline-flex w-fit items-baseline gap-4 font-serif text-2xl tracking-[-0.01em] md:text-4xl"
            >
              <span className="relative">
                Message Barely Fairy
                <span className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/hi:scale-x-100" />
              </span>
              <ArrowUpRight
                className="h-6 w-6 shrink-0 transition-transform duration-500 group-hover/hi:translate-x-1 group-hover/hi:-translate-y-1 md:h-8 md:w-8"
                strokeWidth={1}
              />
            </a>
          </div>
        </SceneLayer>
      </div>

      <SceneLayer range={[0.58, 0.86]} y={[50, 0]} opacity={[0, 1]}>
        <div className="mx-auto w-full max-w-7xl">
          {/* Ticker — the one element that moves on its own clock */}
          <div className="mb-8 flex overflow-hidden border-y border-on-primary/15 py-3">
            {[0, 1].map((track) => (
              <div
                key={track}
                aria-hidden={track === 1}
                className="flex shrink-0 animate-marquee gap-8 pr-8 font-mono text-[11px] tracking-[0.05em] whitespace-nowrap text-on-primary/50 uppercase motion-reduce:animate-none"
              >
                {[...TICKER, ...TICKER].map((t, i) => (
                  <span key={i} className="flex items-center gap-8">
                    {t}
                    <span aria-hidden>·</span>
                  </span>
                ))}
              </div>
            ))}
          </div>

          <dl className="flex flex-wrap items-baseline gap-x-8 gap-y-2 font-mono text-[11px] tracking-[0.05em] uppercase">
            {madeWith.map(([term, value]) => (
              <div key={term} className="flex items-baseline gap-2">
                <dt className="text-on-primary/50">{term}</dt>
                <dd className="text-on-primary">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </SceneLayer>
    </Scene>
  );
}
