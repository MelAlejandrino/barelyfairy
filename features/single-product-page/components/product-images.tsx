"use client";

import Image from "next/image";
import { urlFor } from "@/sanity/client";
import type { Image as SanityImage } from "@sanity/types";
import { ParallaxImage, useDesktop } from "@/components/shared/scroll";

interface ProductImagesProps {
  featuredImage?: SanityImage;
  gallery?: SanityImage[];
  title: string;
}

/**
 * Stacked plates on desktop, a swipe rail on phones.
 *
 * The plates only work next to the sticky spec panel. In one column they became
 * a vertical pile — each one is `aspect-[4/5]` at full width, so ~125vw of height
 * apiece, and three shots put the price nearly four screens down the page. The
 * rail spends one screen instead of four and still gives every shot its own
 * moment.
 *
 * Two details the rail needs to not look broken. `scroll-px-6` — snap positions
 * ignore padding, so without it the first card lands flush against the viewport
 * edge instead of the page gutter. And slides at 86vw rather than full width, so
 * the next one peeks: that peek is the only affordance saying there is more.
 */
export default function ProductImages({
  featuredImage,
  gallery,
  title,
}: ProductImagesProps) {
  const desktop = useDesktop();
  const images = [
    ...(featuredImage ? [featuredImage] : []),
    ...(gallery ?? []),
  ];

  if (images.length === 0) {
    return (
      <div className="aspect-[4/5] w-full rounded-sm bg-surface-container-low" />
    );
  }

  if (!desktop) {
    return (
      // -mx-6 cancels the section gutter so the rail bleeds; the rail's own px-6
      // puts the first slide back on the gutter line.
      <div className="-mx-6">
        <ul className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-6 px-6">
          {images.map((img, i) => (
            <li
              key={i}
              className="relative aspect-[4/5] w-[86vw] shrink-0 snap-start overflow-hidden rounded-sm bg-surface-container-low"
            >
              <Image
                src={urlFor(img).url()}
                alt={i === 0 ? title : `${title} — view ${i + 1}`}
                fill
                className="object-cover"
                sizes="86vw"
                priority={i === 0}
              />
            </li>
          ))}
        </ul>

        {images.length > 1 && (
          <p className="mt-3 px-6 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums">
            Swipe · {String(images.length).padStart(2, "0")} views
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* First plate is priority and unparallaxed — it is often above the fold */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-surface-container-low">
        <Image
          src={urlFor(images[0]).url()}
          alt={title}
          fill
          className="object-cover"
          sizes="58vw"
          priority
        />
      </div>

      {images.slice(1).map((img, i) => (
        <ParallaxImage
          key={i}
          src={urlFor(img).url()}
          alt={`${title} — view ${i + 2}`}
          shift={6}
          sizes="58vw"
          className={
            // Alternate the crop so the column has rhythm, not a stack of clones
            i % 2 === 0
              ? "aspect-[5/4] w-full rounded-sm"
              : "aspect-[4/5] w-full rounded-sm"
          }
        />
      ))}
    </div>
  );
}
