"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useProducts } from "@/hooks/use-products";
import ProductCard from "./components/product-card";
import ProductSearch from "./components/product-search";
import ProductFilters from "./components/product-filters";
import { Scene, SceneLayer, ScrubIn } from "@/components/shared/scroll";
import { cn } from "@/lib/utils";

const MAX_PRICE_LIMIT = 1000;

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const pageButton =
  "rounded-sm border border-outline-variant px-4 py-2 font-mono text-[11px] tracking-[0.05em] uppercase text-on-surface transition-colors hover:border-outline hover:bg-surface-container-low disabled:opacity-40 disabled:pointer-events-none";

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE_LIMIT);

  // Category lives in the URL so a filtered view is linkable and back-navigable.
  const setCategory = useCallback(
    (slug: string | null) => {
      router.replace(slug ? `/products?category=${slug}` : "/products", {
        scroll: false,
      });
    },
    [router],
  );

  const clearFilters = () => {
    setCategory(null);
    setMinPrice(0);
    setMaxPrice(MAX_PRICE_LIMIT);
    setSearch("");
  };

  const debouncedSearch = useDebounce(search, 400);
  const debouncedMinPrice = useDebounce(minPrice, 400);
  const debouncedMaxPrice = useDebounce(maxPrice, 400);

  const { products, loading, error, currentPage, totalPages, goToPage } =
    useProducts({
      search: debouncedSearch,
      categorySlug: category,
      minPrice: debouncedMinPrice,
      maxPrice: debouncedMaxPrice,
    });

  const heading = category ? category.replace(/-/g, " ") : "The catalogue";

  return (
    <main>
      {/* Scene 1 — pinned masthead, same philosophy as the home scenes */}
      <Scene length={1.5} stageClassName="flex items-end px-6 pb-16">
        <div className="pointer-events-none absolute inset-x-0 top-[16%] z-0 overflow-hidden select-none">
          <SceneLayer x={[240, -240]} className="w-max">
            <span
              aria-hidden
              className="block font-serif text-[22vw] leading-[1.15] whitespace-nowrap text-on-surface/[0.05]"
            >
              every piece · every piece · every piece ·
            </span>
          </SceneLayer>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <SceneLayer
            range={[0, 0.2]}
            y={[40, 0]}
            opacity={[0, 1]}
            className="mb-8"
          >
            <p className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
              Barely Fairy — Index
            </p>
          </SceneLayer>

          <h1
            key={heading}
            className="font-serif text-[clamp(2.75rem,10vw,8rem)] leading-[0.88] tracking-[-0.03em] text-on-surface capitalize"
          >
            <span className="block overflow-hidden pb-[0.14em]">
              <SceneLayer
                as="span"
                range={[0.05, 0.3]}
                y={[120, 0]}
                className="block"
              >
                {heading}
              </SceneLayer>
            </span>
          </h1>

          <SceneLayer range={[0.25, 0.5]} y={[60, 0]} opacity={[0, 1]}>
            <p className="mt-8 max-w-md leading-relaxed text-on-surface-variant">
              Each one is made after you order it, so nothing here is sitting in
              a box. Take your time.
            </p>
          </SceneLayer>
        </div>
      </Scene>

      {/* Controls — sticky under the navbar so filtering never means scrolling up */}
      <div className="sticky top-[var(--nav-h)] z-30 border-y border-outline-variant bg-surface/90 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <ProductFilters
            selectedCategory={category}
            onCategoryChange={setCategory}
            minPrice={minPrice}
            maxPrice={maxPrice}
            onMinPriceChange={setMinPrice}
            onMaxPriceChange={setMaxPrice}
            onClearFilters={clearFilters}
          />
          <div className="lg:w-64 lg:shrink-0">
            <ProductSearch value={search} onChange={setSearch} />
          </div>
        </div>
      </div>

      {/* Scene 2 — the index itself */}
      <section className="mx-auto w-full max-w-7xl px-6 py-20">
        {error && (
          <p
            role="alert"
            className="rounded-sm bg-error-container p-4 text-sm text-on-error-container"
          >
            Something went wrong loading the catalogue. Please try again.
          </p>
        )}

        {loading && (
          <div className="grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  "aspect-[4/5] animate-pulse rounded-sm bg-surface-container-low",
                  i % 3 === 1 && "md:mt-16",
                  i % 3 === 2 && "md:mt-8",
                )}
              />
            ))}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="py-24 text-center">
            <p className="mb-3 font-serif text-4xl text-on-surface">
              Nothing here yet
            </p>
            <p className="text-sm text-on-surface-variant">
              Try a wider price range, or ask me for something custom.
            </p>
          </div>
        )}

        {!loading && products.length > 0 && (
          <>
            <p className="mb-12 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums">
              {String(products.length).padStart(2, "0")} piece
              {products.length !== 1 ? "s" : ""}
            </p>
            {/* Offset columns — a plain aligned grid is the template look */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-3 md:gap-x-10 md:gap-y-28">
              {products.map((product, i) => (
                <ScrubIn
                  key={product._id}
                  index={i % 3}
                  className={cn(
                    i % 3 === 1 && "md:mt-24",
                    i % 3 === 2 && "md:mt-12",
                  )}
                >
                  <ProductCard product={product} index={i} />
                </ScrubIn>
              ))}
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="mt-24 flex items-center justify-center gap-6 border-t border-outline-variant pt-10">
            <button
              type="button"
              className={pageButton}
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              Prev
            </button>
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              {String(currentPage).padStart(2, "0")} /{" "}
              {String(totalPages).padStart(2, "0")}
            </span>
            <button
              type="button"
              className={pageButton}
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
