import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Product } from "@/types/products"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Single price, or the variant range. Empty string when unpriced. */
export function getDisplayPrice(product: Product): string {
  if (product.hasVariants && product.variants?.length) {
    const prices = product.variants.map((v) => v.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    return min === max ? `₱${min}` : `₱${min}–₱${max}`
  }
  return product.price != null ? `₱${product.price}` : ""
}
