"use client";

import { useCategories } from "@/hooks/use-categories";
import { META } from "@/components/shared/section";
import { cn } from "@/lib/utils";

/**
 * The catalogue's controls: kind, price, search.
 *
 * All three are text. No chips, no bordered boxes, no dropdowns — the selected
 * option is stated in the accent colour with a rule under it, which is the same
 * way the navbar states the current page. The search field is an underline, so
 * the bar reads as a line of type rather than as a control panel.
 *
 * Named price bands rather than two number inputs: a gift shopper does not
 * arrive knowing they want ₱250–₱480 of crochet. The bands map onto the same
 * min/max the query already takes.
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

function option(active: boolean) {
  return cn(
    "cursor-pointer border-b pb-0.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-200",
    active
      ? "border-primary text-primary"
      : "border-transparent text-on-surface-variant hover:text-on-surface",
  );
}

export default function CatalogueControls({
  selectedCategory,
  onCategoryChange,
  bandId,
  onBandChange,
  search,
  onSearchChange,
  onClearFilters,
  hasFilters,
}: {
  selectedCategory: string | null;
  onCategoryChange: (slug: string | null) => void;
  bandId: string;
  onBandChange: (id: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  onClearFilters: () => void;
  hasFilters: boolean;
}) {
  const { categories, loading } = useCategories();

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-12">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-3">
          <span className={cn(META, "w-12 shrink-0")}>
            Kind
          </span>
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

        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-3">
          <span className={cn(META, "w-12 shrink-0")}>
            Price
          </span>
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
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className={cn(
                META,
                "cursor-pointer underline underline-offset-4 transition-colors duration-200 hover:text-on-surface",
              )}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="lg:w-64 lg:shrink-0">
        <label htmlFor="catalogue-search" className="sr-only">
          Search pieces
        </label>
        <input
          id="catalogue-search"
          type="search"
          placeholder="Search pieces"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full border-b border-outline-variant bg-transparent pb-2 text-sm text-on-surface transition-colors duration-200 placeholder:text-on-surface-variant focus:border-primary"
        />
      </div>
    </div>
  );
}
