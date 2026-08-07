"use client";

import Image from "next/image";
import Link from "next/link";
import { Scene, SceneLayer } from "@/components/shared/scroll";
import { SplitLine } from "@/components/shared/gsap";
import { madeWith } from "@/lib/constant";

const TICKER = ["amigurumi", "flowers", "keychains", "custom orders"];

interface HeroProps {
  /** Most recent piece — the hero's only image. */
  image?: { url: string; title: string } | null;
}

/**
 * (01). Pinned for one screen: the composition assembles over the first ~45% of
 * the track and departs over the rest, every layer at its own rate. All of that
 * is scrubbed, so scrolling back up reassembles it exactly. StudioNote rises
 * over the stage across that same screen — see the overlap note in page.tsx,
 * which is also why `length` can't drop below 2.
 *
 * The arrival is the exception. Nothing sits above the hero to scroll it into
 * view, so every element rises in on load — `animate-rise` staggered by
 * `[animation-delay:*]`, with the headline's per-character `SplitLine` woven
 * into the same sequence. Read the delays top to bottom; they are the order.
 *
 * `animate-rise` never goes on a `SceneLayer` itself — see globals.css.
 */
export default function Hero({ image }: HeroProps) {
  return (
    <Scene
      length={2.5}
      stageClassName="grid grid-rows-[auto_1fr_auto] gap-y-[3svh] pt-[5svh] pb-[3svh] pl-6 pr-6 md:pr-0"
    >
      {/* Slowest layer: leads the scroll slightly and zooms out across the scene */}
      {image && (
        <div className="absolute inset-y-0 right-0 z-0 hidden w-[36%] animate-rise overflow-hidden motion-reduce:animate-none md:block">
          <SceneLayer
            y={[0, -70]}
            scale={[1.1, 1]}
            className="absolute inset-x-0 -inset-y-[12%]"
          >
            <Image
              src={image.url}
              alt={image.title}
              fill
              className="object-cover saturate-[0.94] contrast-[1.03]"
              sizes="40vw"
              priority
            />
          </SceneLayer>
          {/* Scrim, not mix-blend: deterministic against any photograph */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-inverse-surface/80 via-inverse-surface/25 via-45% to-transparent"
          />
          <span className="absolute bottom-6 left-6 z-10 font-mono text-[11px] tracking-[0.05em] text-inverse-on-surface uppercase">
            Latest — {image.title}
          </span>
        </div>
      )}

      {/* Chrome: barely moves, fades earliest */}
      <SceneLayer
        range={[0, 0.85]}
        y={[0, -28]}
        opacity={[1, 0]}
        className="relative z-10 flex w-full items-baseline justify-between font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase md:pr-[44%]"
      >
        <span className="animate-rise [animation-delay:80ms] motion-reduce:animate-none">
          (01) — Barely Fairy, crochet studio
        </span>
        <span className="hidden animate-rise [animation-delay:140ms] motion-reduce:animate-none sm:inline">
          Philippines
        </span>
      </SceneLayer>

      <div className="relative z-10 flex min-h-0 w-full flex-col justify-center md:pr-[44%]">
        {/* Headline lags the page on the way out */}
        <SceneLayer range={[0, 1]} y={[0, 120]} opacity={[1, 0]}>
          {/* The only per-character reveal on the site. It is the first thing
              anyone sees and it plays once — everywhere else, motion is
              scrubbed to the scroll position. */}
          <h1 className="relative font-serif text-[clamp(3.25rem,min(13vw,16svh),12rem)] leading-[0.88] tracking-[-0.03em] text-on-surface md:text-[clamp(3rem,min(10.5vw,15svh),9rem)]">
            <SplitLine delay={0.15}>Handmade</SplitLine>
            <SplitLine delay={0.28} className="pl-[8vw] md:pl-[10vw]">
              by <span className="text-primary-container italic">Mary</span>
            </SplitLine>
          </h1>
        </SceneLayer>

        {/* Copy travels further and starts a beat later */}
        <SceneLayer
          range={[0.05, 0.94]}
          y={[0, 70]}
          opacity={[1, 0]}
          className="mt-[3svh] max-w-md md:ml-[10vw]"
        >
          {/* Lands after the headline's per-character reveal has got going. */}
          <p className="animate-rise leading-relaxed text-on-surface-variant [animation-delay:460ms] motion-reduce:animate-none md:text-lg">
            Flowers that never wilt, small creatures with opinions, and the kind
            of keychain you actually notice. Worked stitch by stitch, by me,
            after you ask for it.
          </p>
          <div className="mt-[3svh] flex animate-rise flex-wrap items-center gap-x-6 gap-y-3 [animation-delay:580ms] motion-reduce:animate-none">
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container active:scale-[0.98]"
            >
              See what I&apos;ve made
            </Link>
            <Link
              href="#work"
              className="group/link relative font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase transition-colors hover:text-on-surface"
            >
              Selected pieces
              <span className="absolute -bottom-1.5 left-0 h-px w-full origin-right bg-current transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/link:origin-left group-hover/link:scale-x-0" />
            </Link>
          </div>
        </SceneLayer>
      </div>

      {/* Bottom colophon: the least movement of anything on screen */}
      <SceneLayer
        range={[0, 0.8]}
        y={[0, -16]}
        opacity={[1, 0]}
        className="relative z-10 w-full md:pr-[44%]"
      >
        <div className="mb-3 hidden animate-rise overflow-hidden border-y border-outline-variant py-2 [animation-delay:660ms] motion-reduce:animate-none lg:flex">
          {[0, 1].map((track) => (
            <div
              key={track}
              aria-hidden={track === 1}
              className="flex shrink-0 animate-marquee gap-6 pr-6 font-mono text-[11px] tracking-[0.05em] whitespace-nowrap text-on-surface-variant/70 uppercase motion-reduce:animate-none"
            >
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} className="flex items-center gap-6">
                  {t}
                  <span aria-hidden>·</span>
                </span>
              ))}
            </div>
          ))}
        </div>

        <dl className="flex w-full animate-rise flex-wrap items-baseline gap-x-8 gap-y-2 border-t border-outline-variant pt-4 font-mono text-[11px] tracking-[0.05em] uppercase [animation-delay:740ms] motion-reduce:animate-none lg:border-t-0 lg:pt-0">
          {madeWith.map(([term, value]) => (
            <div key={term} className="flex items-baseline gap-2">
              <dt className="text-on-surface-variant/70">{term}</dt>
              <dd className="text-on-surface">{value}</dd>
            </div>
          ))}
          <span className="hidden text-on-surface-variant sm:inline">
            ↓ Scroll
          </span>
        </dl>
      </SceneLayer>
    </Scene>
  );
}
