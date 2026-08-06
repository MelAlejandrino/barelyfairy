"use client";

import { Scene, SceneLayer } from "@/components/shared/scroll";

const QUOTE = [
  "I started crocheting because I",
  "wanted a flower that wouldn't die",
  "on my desk. Nine hundred stitches",
  "later I had one.",
];

const CODA = ["I've been making them for", "other people ever since."];

/**
 * (02). Pinned for 2.4 screens. The quote assembles line by line across the
 * first two thirds of the track — the extra scroll distance IS the animation,
 * not empty space — then the whole block lifts away.
 */
export default function StudioNote() {
  return (
    <Scene
      length={1.8}
      stageClassName="flex items-center bg-inverse-surface px-6 text-inverse-on-surface"
    >
      {/* Background layer — the slowest thing in the scene */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center overflow-hidden select-none">
        <SceneLayer x={[260, -260]} className="w-max">
          <span
            aria-hidden
            className="block font-serif text-[26vw] leading-[1.15] whitespace-nowrap text-inverse-on-surface/[0.07]"
          >
            made by hand · made by hand · made by hand ·
          </span>
        </SceneLayer>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-5xl">
        <SceneLayer
          range={[0, 0.2]}
          y={[40, 0]}
          opacity={[0, 1]}
          className="mb-10"
        >
          <p className="font-mono text-[11px] tracking-[0.05em] text-inverse-on-surface/50 uppercase">
            (02) — The studio
          </p>
        </SceneLayer>

        <blockquote className="font-serif text-[clamp(1.75rem,5.5vw,4.25rem)] leading-[1.12] tracking-[-0.02em]">
          {/* Each line owns its own slice of the timeline, so the quote writes
              itself out as you scroll and un-writes as you scroll back. */}
          {QUOTE.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.14em]">
              <SceneLayer
                as="span"
                range={[0.08 + i * 0.09, 0.28 + i * 0.09]}
                y={[90, 0]}
                opacity={[0, 1]}
                className="block"
              >
                {line}
              </SceneLayer>
            </span>
          ))}
          {CODA.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.14em]">
              <SceneLayer
                as="span"
                range={[
                  0.08 + (QUOTE.length + i) * 0.09,
                  0.28 + (QUOTE.length + i) * 0.09,
                ]}
                y={[90, 0]}
                opacity={[0, 1]}
                className="block text-inverse-primary italic"
              >
                {line}
              </SceneLayer>
            </span>
          ))}
        </blockquote>

        {/* Signature arrives last and drifts against the quote */}
        <SceneLayer
          range={[0.55, 0.85]}
          y={[60, 0]}
          opacity={[0, 1]}
          className="mt-14"
        >
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-t border-inverse-on-surface/20 pt-5 font-mono text-[11px] tracking-[0.05em] uppercase">
            <span className="text-inverse-on-surface">Mary</span>
            <span className="text-inverse-on-surface/50">
              Founder, maker, packer
            </span>
            <span className="ml-auto hidden text-inverse-on-surface/50 sm:inline">
              Est. Philippines
            </span>
          </div>
        </SceneLayer>
      </div>
    </Scene>
  );
}
