"use client";

import Image from "next/image";
import { Scene, SceneLayer } from "@/components/shared/scroll";

/**
 * Image band between two scenes. Pinned for 1.8 screens so the zoom-out and the
 * travelling word actually have room to read; it doubles as the transition into
 * the work section rather than a hard cut.
 */
export default function FullBleed({
  imageUrl,
  word,
}: {
  imageUrl: string;
  word: string;
}) {
  return (
    <Scene length={2.5} stageClassName="relative bg-surface">
      {/* Image: slowest and largest movement in the scene */}
      {/* -inset-y-[14%] gives the layer room to travel into. Without it a
          y-translate on a flush box exposes the page behind it as a strip. */}
      <SceneLayer
        y={[-70, 70]}
        scale={[1.18, 1]}
        className="absolute inset-x-0 -inset-y-[14%] z-0"
      >
        <div className="absolute inset-0">
          <Image
            src={imageUrl}
            alt=""
            fill
            className="object-cover saturate-[0.94] contrast-[1.03]"
            sizes="100vw"
          />
        </div>
      </SceneLayer>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/25 via-45% to-transparent"
      />

      {/* Word travels the other way, and further */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[6%] z-20 overflow-hidden select-none">
        <SceneLayer x={[320, -320]} className="w-max">
          <span
            aria-hidden
            className="block font-serif text-[19vw] leading-[1.15] whitespace-nowrap text-inverse-on-surface/85"
          >
            {word} · {word} · {word} ·
          </span>
        </SceneLayer>
      </div>
    </Scene>
  );
}
