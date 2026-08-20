import Image from "next/image";
import { urlFor } from "@/sanity/client";
import type { Image as SanityImage } from "@sanity/types";
import { META } from "@/components/shared/section";
import { cn } from "@/lib/utils";

/**
 * Every view of the piece: a swipe rail on phones, a stacked column from md.
 *
 * One element tree, two layouts, no JavaScript — the rail is `flex` plus
 * scroll-snap and the column is the same list with `md:flex-col`. It used to
 * branch on a `useDesktop()` media-query hook, which meant the layout could not
 * be decided until React had mounted.
 *
 * Two details the rail needs to not look broken: `scroll-px-6`, because snap
 * positions ignore padding and the first slide would otherwise land flush
 * against the viewport edge instead of the page gutter; and slides at 86vw so
 * the next one peeks, which is the only affordance saying there is more.
 */
export default function ProductImages({
  featuredImage,
  gallery,
  title,
}: {
  featuredImage?: SanityImage;
  gallery?: SanityImage[];
  title: string;
}) {
  const images = [...(featuredImage ? [featuredImage] : []), ...(gallery ?? [])];

  if (images.length === 0) {
    return <div className="aspect-[4/5] w-full bg-surface-container-low" />;
  }

  return (
    <div className="-mx-6 md:mx-0">
      <ul className="no-scrollbar flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 md:flex-col md:gap-4 md:overflow-visible md:px-0">
        {images.map((img, i) => (
          <li
            key={i}
            className="relative aspect-[4/5] w-[86vw] shrink-0 snap-start overflow-hidden bg-surface-container-low md:w-full"
          >
            <Image
              src={urlFor(img).url()}
              alt={i === 0 ? title : `${title} — view ${i + 1}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 86vw, 55vw"
              priority={i === 0}
            />
          </li>
        ))}
      </ul>

      {images.length > 1 && (
        <p className={cn(META, "mt-3 px-6 tabular-nums md:hidden")}>
          Swipe · {String(images.length).padStart(2, "0")} views
        </p>
      )}
    </div>
  );
}
