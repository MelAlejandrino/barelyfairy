"use client";

import { useCategories } from "@/hooks/use-categories";
import { cn } from "@/lib/utils";

/**
 * The catalogue's index bar.
 *
 * Two deliberate departures from what this was:
 *
 * 1. **No chips.** A row of bordered rectangles is the control-panel look
 *    PRODUCT.md lists as an anti-reference, and WINDRUNNER rations borders to
 *    real objects. These are text links — the active one is stated in forest
 *    green with a rule under it, which is the same vocabulary the rest of the
 *    site uses for a selected thing.
 * 2. **Named price bands, not two number inputs.** "Discovery over search":
 *    a gift shopper does not arrive knowing they want ₱250–₱480 of crochet.
 *    Asking them to type two numbers is a hunting interface on a browsing page.
 *    The bands map to the same min/max the query already takes.
 */

export const MAX_PRICE_LIMIT = 1000;

export interface PriceBand {
  id: string;
  label: string;
  min: number;
  max: number;
}

export const PRICE_BANDS: PriceBand[] = [
  { id: "any", label: "Any price", min: 0, max: MAX_PRICE_LIMIT },
  { id: "under-300", label: "Under ₱300", min: 0, max: 300 },
  { id: "mid", label: "₱300 — 600", min: 300, max: 600 },
  { id: "over-600", label: "Over ₱600", min: 600, max: MAX_PRICE_LIMIT },
];

interface ProductFiltersProps {
  selectedCategory: string | null;
  onCategoryChange: (slug: string | null) => void;
  bandId: string;
  onBandChange: (id: string) => void;
  onClearFilters: () => void;
}

/** Borderless, mono, and the selected one is the only coloured thing here. */
function option(active: boolean) {
  return cn(
    "cursor-pointer border-b pb-1 font-mono text-[11px] tracking-[0.05em] uppercase transition-colors",
    active
      ? "border-primary text-primary"
      : "border-transparent text-on-surface-variant hover:text-on-surface",
  );
}

const legend = "font-mono text-[11px] tracking-[0.05em] text-on-surface-variant/70 uppercase";

export default function ProductFilters({
  selectedCategory,
  onCategoryChange,
  bandId,
  onBandChange,
  onClearFilters,
}: ProductFiltersProps) {
  const { categories, loading } = useCategories();
  const hasActiveFilters = selectedCategory !== null || bandId !== "any";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <span className={cn(legend, "w-14 shrink-0")}>Kind</span>
        <button
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => onCategoryChange(null)}
          className={option(selectedCategory === null)}
        >
          Everything
        </button>
        {!loading &&
          categories.map((cat) => {
            const slug = cat.slug.current;
            return (
              <button
                key={cat._id}
                type="button"
                aria-pressed={selectedCategory === slug}
                onClick={() =>
                  onCategoryChange(selectedCategory === slug ? null : slug)
                }
                className={option(selectedCategory === slug)}
              >
                {cat.title}
              </button>
            );
          })}
      </div>

      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
        <span className={cn(legend, "w-14 shrink-0")}>Price</span>
        {PRICE_BANDS.map((band) => (
          <button
            key={band.id}
            type="button"
            aria-pressed={bandId === band.id}
            onClick={() => onBandChange(band.id)}
            className={option(bandId === band.id)}
          >
            {band.label}
          </button>
        ))}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="ml-auto cursor-pointer font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase underline underline-offset-4 transition-colors hover:text-on-surface"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
