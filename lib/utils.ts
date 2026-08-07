import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Product } from "@/types/products"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Single price, or the variant range. Empty string when unpriced.
 *
 * Takes the price fields structurally rather than a whole `Product`, so the
 * trimmed shapes the home page and the related-pieces query return can use it
 * without a cast.
 */
export function getDisplayPrice(
  product: Pick<Product, "hasVariants" | "variants" | "price">,
): string {
  if (product.hasVariants && product.variants?.length) {
    const prices = product.variants.map((v) => v.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    return min === max ? `₱${min}` : `₱${min}–₱${max}`
  }
  return product.price != null ? `₱${product.price}` : ""
}
