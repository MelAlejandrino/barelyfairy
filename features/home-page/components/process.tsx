"use client";

import { Scene, SceneLayer } from "@/components/shared/scroll";

const steps = [
  {
    n: "01",
    title: "Find a piece",
    body: "Browse the catalogue, or tell me what you had in mind. Custom is normal here.",
  },
  {
    n: "02",
    title: "I start it",
    body: "Nothing is pre-made. Small pieces take days, bigger ones take a week or two.",
  },
  {
    n: "03",
    title: "It goes to you",
    body: "Packed by hand, with a note, shipped anywhere in the Philippines.",
  },
];

/**
 * (05). Pinned for 2.2 screens. The three steps arrive in sequence across the
 * track — the scroll distance is literally the reading order.
 */
export default function Process() {
  return (
    <Scene
      length={2.5}
      stageClassName="flex items-center overflow-hidden bg-surface-container-low px-6"
    >
      {/* Background layer — slowest */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden select-none">
        <SceneLayer x={[-200, 200]} className="w-max">
          <span
            aria-hidden
            className="block font-serif text-[22vw] leading-[1.15] whitespace-nowrap text-on-surface/[0.05]"
          >
            made to order · made to order ·
          </span>
        </SceneLayer>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <SceneLayer
          range={[0, 0.18]}
          y={[40, 0]}
          opacity={[0, 1]}
          className="mb-6"
        >
          <p className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            (05) — How it works
          </p>
        </SceneLayer>

        <h2 className="mb-16 font-serif text-[clamp(2.25rem,7vw,5rem)] leading-[0.9] tracking-[-0.03em] text-on-surface">
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer
              as="span"
              range={[0.05, 0.25]}
              y={[100, 0]}
              className="block"
            >
              No cart.
            </SceneLayer>
          </span>
          <span className="block overflow-hidden pb-[0.14em]">
            <SceneLayer
              as="span"
              range={[0.12, 0.32]}
              y={[100, 0]}
              className="block pl-[8vw] italic"
            >
              Just a message.
            </SceneLayer>
          </span>
        </h2>

        {/* Steps land one after another, each travelling a different distance */}
        <ol className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-3">
          {steps.map((step, i) => (
            <SceneLayer
              key={step.n}
              as="div"
              // Last step lands at 0.70, clear of the next Curtain's 0.75 hold.
              range={[0.26 + i * 0.075, 0.475 + i * 0.075]}
              y={[70 + i * 30, 0]}
              opacity={[0, 1]}
            >
              <li className="flex flex-col gap-3 border-t border-outline-variant pt-5">
                <span className="font-mono text-[11px] tracking-[0.05em] text-primary tabular-nums">
                  {step.n}
                </span>
                <h3 className="font-serif text-2xl leading-tight tracking-[-0.01em] text-on-surface md:text-3xl">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-on-surface-variant">
                  {step.body}
                </p>
              </li>
            </SceneLayer>
          ))}
        </ol>
      </div>
    </Scene>
  );
}
