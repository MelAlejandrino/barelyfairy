import Image from "next/image";
import Link from "next/link";
import { META } from "@/components/shared/section";
import { urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";
import { cn } from "@/lib/utils";

/**
 * One card vocabulary for the whole catalogue: image, hairline, name, price.
 *
 * There is no featured variant and no staggered column tops any more. Every
 * piece is presented the same way at the same size, which is what lets the
 * photographs be the thing that differs between them. The title is in the
 * display serif — size carries the hierarchy, never a weight utility.
 */
export default function ProductCard({
  product,
  number,
}: {
  product: Product;
  /** Catalogue number, continuous across pages. */
  number?: number;
}) {
  const displayPrice = getDisplayPrice(product);
  const imageUrl = product.featured_image
    ? urlFor(product.featured_image).url()
    : null;

  return (
    <Link href={`/products/${product.slug.current}`} className="group block">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
        {imageUrl && (
          <Image
            src={imageUrl}
            alt={product.title}
            fill
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
          />
        )}
      </div>

      <div className="mt-4 border-t border-outline-variant pt-4">
        <p className={META}>
          {number != null && (
            <span className="tabular-nums">
              {String(number).padStart(2, "0")}
            </span>
          )}
          {product.category?.title && ` · ${product.category.title}`}
        </p>

        {/* Wraps rather than truncating — a piece called "Chunky forget-me-not"
            should not arrive as "Chunky forget…". Three lines and a smaller size
            in the two-up phone column, where a 20px serif clamps mid-word. */}
        <h3 className="mt-2 line-clamp-3 font-serif text-lg leading-[1.2] tracking-[-0.01em] text-on-surface transition-colors duration-200 group-hover:text-primary sm:line-clamp-2 sm:text-xl md:text-2xl">
          {product.title}
        </h3>

        <p className={cn(META, "mt-2 text-on-surface tabular-nums")}>
          {displayPrice || "On request"}
          {product.hasVariants && (
            <span className="text-on-surface-variant"> · variants</span>
          )}
        </p>
      </div>
    </Link>
  );
}
