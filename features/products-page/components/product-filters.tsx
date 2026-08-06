"use client";

import { useCategories } from "@/hooks/use-categories";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ProductFiltersProps {
  selectedCategory: string | null;
  onCategoryChange: (slug: string | null) => void;
  minPrice: number;
  maxPrice: number;
  onMinPriceChange: (value: number) => void;
  onMaxPriceChange: (value: number) => void;
  onClearFilters: () => void;
}

const MAX_PRICE_LIMIT = 1000;

function chip(active: boolean) {
  return cn(
    "cursor-pointer rounded-sm border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.05em] transition-colors",
    active
      ? "border-primary bg-primary text-on-primary"
      : "border-outline-variant text-on-surface-variant hover:border-outline hover:text-on-surface",
  );
}

export default function ProductFilters({
  selectedCategory,
  onCategoryChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onClearFilters,
}: ProductFiltersProps) {
  const { categories, loading } = useCategories();

  const hasActiveFilters =
    selectedCategory !== null || minPrice > 0 || maxPrice < MAX_PRICE_LIMIT;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={selectedCategory === null}
          onClick={() => onCategoryChange(null)}
          className={chip(selectedCategory === null)}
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
                className={chip(selectedCategory === slug)}
              >
                {cat.title}
              </button>
            );
          })}
      </div>

      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
          ₱
        </span>
        <Input
          type="number"
          min={0}
          placeholder="Min"
          aria-label="Minimum price in pesos"
          value={minPrice === 0 ? "" : minPrice}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            onMinPriceChange(isNaN(val) ? 0 : val);
          }}
          className="h-8 max-w-[88px] font-mono text-sm"
        />
        <span className="font-mono text-xs text-on-surface-variant">—</span>
        <Input
          type="number"
          min={0}
          placeholder="Max"
          aria-label="Maximum price in pesos"
          value={maxPrice >= MAX_PRICE_LIMIT ? "" : maxPrice}
          onChange={(e) => {
            const val = parseInt(e.target.value);
            onMaxPriceChange(isNaN(val) ? MAX_PRICE_LIMIT : val);
          }}
          className="h-8 max-w-[88px] font-mono text-sm"
        />
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase underline underline-offset-4 transition-colors hover:text-on-surface"
        >
          Reset
        </button>
      )}
    </div>
  );
}
