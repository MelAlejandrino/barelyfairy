import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ParallaxImage } from "@/components/shared/scroll";
import { urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";

interface ProductCardProps {
  product: Product;
  /** Catalogue number, continuous across pages. */
  number?: number;
}

/**
 * The title is set in the display serif, which is the whole point of the change:
 * it was `text-sm font-semibold` sans, and a 14px semibold label is the one place
 * on this site where the identity disappeared and the page read as a list of
 * search results. The piece's name is a headline moment, same as it is on the
 * home page's shelf. Size carries the hierarchy — never a weight utility on
 * `font-serif`, which only ships at 400 and would synthesise a bold.
 */
/**
 * The lead piece, spanning two columns with its name set over the photograph.
 *
 * This is the home shelf's card vocabulary, brought onto the catalogue: same
 * scrim, same overlaid display type, same mono price. An evenly-tiled grid of
 * identical cards is the template look, and one deliberate break at the top of
 * the page gives the index a first beat instead of starting mid-scan.
 */
export function FeaturedProductCard({ product, number }: ProductCardProps) {
  const displayPrice = getDisplayPrice(product);
  const imageUrl = product.featured_image
    ? urlFor(product.featured_image).url()
    : null;

  return (
    <Link
      href={`/products/${product.slug.current}`}
      className="group/lead relative col-span-2 flex flex-col overflow-hidden rounded-sm bg-surface-container-low"
    >
      {imageUrl && (
        <ParallaxImage
          src={imageUrl}
          alt={product.title}
          shift={4}
          scrim="bottom"
          sizes="(max-width: 768px) 100vw, 66vw"
          className="aspect-[4/5] w-full md:aspect-[16/11]"
        />
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 p-6 md:p-8">
        <div className="mb-3 flex items-center gap-3 font-mono text-[11px] tracking-[0.05em] text-inverse-on-surface/75 uppercase tabular-nums">
          {number != null && <span>{String(number).padStart(2, "0")}</span>}
          <span>The lead piece</span>
        </div>
        <h3 className="font-serif text-[clamp(1.75rem,4vw,3rem)] leading-[1.02] tracking-[-0.02em] text-inverse-on-surface">
          {product.title}
        </h3>
        <div className="mt-3 flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <span className="font-mono text-base text-inverse-on-surface tabular-nums">
            {displayPrice}
            {product.hasVariants && " · variants"}
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.05em] text-inverse-on-surface/75 uppercase">
            See it
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover/lead:translate-x-1 group-hover/lead:-translate-y-1"
              strokeWidth={1.5}
            />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function ProductCard({ product, number }: ProductCardProps) {
  const displayPrice = getDisplayPrice(product);
  const imageUrl = product.featured_image
    ? urlFor(product.featured_image).url()
    : null;

  return (
    <Link
      href={`/products/${product.slug.current}`}
      className="group flex w-full flex-col"
    >
      {imageUrl ? (
        <ParallaxImage
          src={imageUrl}
          alt={product.title}
          shift={5}
          sizes="(max-width: 768px) 50vw, 33vw"
          className="aspect-[4/5] w-full rounded-sm"
        />
      ) : (
        <div className="aspect-[4/5] w-full rounded-sm bg-surface-container-low" />
      )}

      <div className="flex items-start gap-3 pt-4">
        {number != null && (
          <span className="shrink-0 pt-1 font-mono text-[11px] text-on-surface-variant tabular-nums">
            {String(number).padStart(2, "0")}
          </span>
        )}

        <div className="min-w-0 flex-1">
          {/* Wraps to two lines rather than truncating — a piece called
              "Chunky forget-me-not" should not arrive as "Chunky forget…". */}
          <h3 className="line-clamp-2 font-serif text-lg leading-[1.15] tracking-[-0.01em] text-on-surface transition-colors group-hover:text-primary-container md:text-xl">
            {product.title}
          </h3>
          <p className="mt-1.5 font-mono text-xs text-on-surface-variant tabular-nums">
            {displayPrice}
            {product.hasVariants && (
              <span className="text-on-surface-variant/70"> · variants</span>
            )}
          </p>
        </div>

        <ArrowUpRight
          aria-hidden
          className="mt-1 h-4 w-4 shrink-0 -translate-x-1 text-on-surface-variant opacity-0 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0 group-hover:text-primary-container group-hover:opacity-100"
          strokeWidth={1.5}
        />
      </div>
    </Link>
  );
}
