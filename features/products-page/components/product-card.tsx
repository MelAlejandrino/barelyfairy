import Link from "next/link";
import { ParallaxImage } from "@/components/shared/scroll";
import { urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";

interface ProductCardProps {
  product: Product;
  /** Position in the current page, shown as a catalogue number. */
  index?: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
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

      <div className="flex items-baseline gap-3 pt-4">
        {index != null && (
          <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-on-surface transition-colors group-hover:text-primary-container">
            {product.title}
          </p>
          <p className="mt-1 font-mono text-xs text-on-surface-variant">
            {displayPrice}
            {product.hasVariants && " · variants"}
          </p>
        </div>
      </div>
    </Link>
  );
}
