"use client";

import Image from "next/image";
import { urlFor } from "@/sanity/client";
import type { Image as SanityImage } from "@sanity/types";
import { ParallaxImage } from "@/components/shared/scroll";

interface ProductImagesProps {
  featuredImage?: SanityImage;
  gallery?: SanityImage[];
  title: string;
}

/**
 * Stacked plates rather than a thumbnail switcher — the column scrolls past a
 * sticky spec panel, so every shot gets its own moment instead of hiding behind
 * a control the visitor has to discover.
 */
export default function ProductImages({
  featuredImage,
  gallery,
  title,
}: ProductImagesProps) {
  const images = [
    ...(featuredImage ? [featuredImage] : []),
    ...(gallery ?? []),
  ];

  if (images.length === 0) {
    return (
      <div className="aspect-[4/5] w-full rounded-sm bg-surface-container-low" />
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
          sizes="(max-width: 768px) 100vw, 58vw"
          priority
        />
      </div>

      {images.slice(1).map((img, i) => (
        <ParallaxImage
          key={i}
          src={urlFor(img).url()}
          alt={`${title} — view ${i + 2}`}
          shift={6}
          sizes="(max-width: 768px) 100vw, 58vw"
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
