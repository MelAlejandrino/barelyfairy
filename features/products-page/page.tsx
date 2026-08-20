"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PAGE_SIZE, useProducts } from "@/hooks/use-products";
import ProductCard from "./components/product-card";
import CatalogueControls, { PRICE_BANDS } from "./components/product-filters";
import {
  BUTTON,
  CONTAINER,
  Eyebrow,
  META,
  QUIET_LINK,
} from "@/components/shared/section";
import { FB_LINK } from "@/lib/constant";
import { cn } from "@/lib/utils";

/** Two up on phones, three from lg. One aspect ratio, one card. */
const GRID =
  "grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-8 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const pageLink =
  "cursor-pointer font-mono text-[11px] tracking-[0.08em] uppercase text-on-surface transition-colors duration-200 hover:text-primary disabled:pointer-events-none disabled:text-on-surface-variant/40";

/**
 * The catalogue: masthead, controls, grid, pager, one closing offer.
 *
 * Everything is in normal document flow. The list was a pinned stage that
 * advanced row by row on scroll; it is now a grid you scroll, which is both the
 * calmer reading of the page and the one that survives any row count, any
 * breakpoint, and reduced motion without a second layout.
 *
 * The controls bar is the only sticky element besides the navbar, because it is
 * the one thing you reach for repeatedly while scanning a long grid.
 */
export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const [search, setSearch] = useState("");
  // The band is the UI's unit; min/max stay the query's unit.
  const [bandId, setBandId] = useState("any");
  const band = PRICE_BANDS.find((b) => b.id === bandId) ?? PRICE_BANDS[0];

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
    setBandId("any");
    setSearch("");
  };

  const hasFilters = category !== null || bandId !== "any" || search !== "";

  // Only the search needs debouncing — it fires per keystroke. The bands are
  // discrete clicks, so waiting 400ms after one is just latency.
  const debouncedSearch = useDebounce(search, 400);

  const {
    products,
    loading,
    error,
    currentPage,
    totalPages,
    totalCount,
    goToPage,
  } = useProducts({
    search: debouncedSearch,
    categorySlug: category,
    minPrice: band.min,
    maxPrice: band.max,
  });

  const heading = category ? category.replace(/-/g, " ") : "The catalogue";

  /* Placeholders are shaped like the real card so nothing jumps when the data
     lands — and they are flat, not pulsing: a loading state does not need to
     animate to be understood. */
  const skeleton = (
    <div className={GRID} aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          <div className="aspect-[4/5] w-full bg-surface-container-low" />
          <div className="mt-4 border-t border-outline-variant pt-4">
            <div className="h-3 w-16 bg-surface-container" />
            <div className="mt-3 h-4 w-2/3 bg-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );

  const errorBox = (
    <div role="alert" className="max-w-[52ch]">
      <p className="font-serif text-3xl leading-[1.1] text-on-surface">
        That didn&apos;t load
      </p>
      <p className="mt-4 leading-[1.7] text-on-surface-variant">
        The catalogue didn&apos;t come back. Reload the page, or message me and
        I&apos;ll send you photos directly.
      </p>
    </div>
  );

  // An empty catalogue is the moment a custom order is most likely, so the dead
  // end is where the offer belongs.
  const emptyState = (
    <div className="max-w-[52ch]">
      <p className="font-serif text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-on-surface">
        Nothing matches that
      </p>
      <p className="mt-4 leading-[1.7] text-on-surface-variant">
        {hasFilters
          ? "Try a wider price, or a different kind of piece."
          : "There's nothing in the catalogue under that search."}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        {hasFilters && (
          <button type="button" onClick={clearFilters} className={BUTTON}>
            Show everything
          </button>
        )}
        <a
          href={FB_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(META, QUIET_LINK, "hover:text-on-surface")}
        >
          Ask me for something custom
          <span aria-hidden>→</span>
        </a>
      </div>
    </div>
  );

  return (
    <main>
      {/* Masthead */}
      <div className={cn(CONTAINER, "pt-16 pb-10 md:pt-24 md:pb-12")}>
        <Eyebrow>Barely Fairy — Catalogue</Eyebrow>
        <h1 className="mt-6 font-serif text-[clamp(2.5rem,6vw,4rem)] leading-[1.04] tracking-[-0.025em] text-on-surface capitalize">
          {heading}
        </h1>
        <p className="mt-6 max-w-[52ch] leading-[1.7] text-on-surface-variant">
          Each one is made after you order it, so nothing here is sitting in a
          box. Take your time.
        </p>
      </div>

      {/* Controls. Sticky under the navbar, opaque, one hairline each side. */}
      <div className="sticky top-[var(--nav-h)] z-40 border-y border-outline-variant bg-surface">
        <div className={cn(CONTAINER, "py-5")}>
          <CatalogueControls
            selectedCategory={category}
            onCategoryChange={setCategory}
            bandId={bandId}
            onBandChange={setBandId}
            search={search}
            onSearchChange={setSearch}
            onClearFilters={clearFilters}
            hasFilters={hasFilters}
          />
        </div>
      </div>

      {/* Results. The count is the section's heading: it states what the filters
          just did, and aria-live means a screen reader hears the result of a
          filter change instead of silence. */}
      <div className={cn(CONTAINER, "pb-24 md:pb-32")}>
        <p
          aria-live="polite"
          className={cn(META, "py-8 tabular-nums md:py-10")}
        >
          {loading
            ? "Counting"
            : `${String(totalCount).padStart(2, "0")} ${
                totalCount === 1 ? "piece" : "pieces"
              }`}
          {!loading && totalPages > 1 && (
            <span className="text-on-surface-variant">
              {" · "}page {currentPage} of {totalPages}
            </span>
          )}
        </p>

        {error ? (
          errorBox
        ) : loading ? (
          skeleton
        ) : products.length === 0 ? (
          emptyState
        ) : (
          <div className={GRID}>
            {products.map((product, i) => (
              <ProductCard
                key={product._id}
                product={product}
                number={(currentPage - 1) * PAGE_SIZE + i + 1}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && !loading && (
          <nav
            aria-label="Catalogue pages"
            className="mt-16 flex items-baseline justify-between gap-6 border-t border-outline-variant pt-6"
          >
            <button
              type="button"
              className={pageLink}
              disabled={currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              ← Previous
            </button>
            <span className={cn(META, "tabular-nums")}>
              {String(currentPage).padStart(2, "0")} /{" "}
              {String(totalPages).padStart(2, "0")}
            </span>
            <button
              type="button"
              className={pageLink}
              disabled={currentPage === totalPages}
              onClick={() => goToPage(currentPage + 1)}
            >
              Next →
            </button>
          </nav>
        )}
      </div>

      {/* The catalogue used to end on a disabled Next button. It ends on an
          offer instead — a tonal band, not a second green one: the home page
          owns that close. */}
      <section className="border-t border-outline-variant bg-surface-container-low py-20 md:py-24">
        <div
          className={cn(
            CONTAINER,
            "flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-16",
          )}
        >
          <div>
            <Eyebrow>Custom orders</Eyebrow>
            <h2 className="mt-5 max-w-[24ch] font-serif text-[clamp(1.875rem,4.5vw,2.75rem)] leading-[1.06] tracking-[-0.02em] text-on-surface">
              Not seeing your piece?
            </h2>
            <p className="mt-5 max-w-[46ch] leading-[1.7] text-on-surface-variant">
              Custom is normal here. Tell me the colours, the size, or just the
              occasion, and I&apos;ll work out the rest with you.
            </p>
          </div>

          <a
            href={FB_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex w-fit shrink-0 items-baseline gap-3 font-serif text-2xl tracking-[-0.01em] text-on-surface"
          >
            <span className="border-b border-outline-variant pb-1 transition-colors duration-200 group-hover:border-primary">
              Ask for something made
            </span>
            <span
              aria-hidden
              className="transition-transform duration-200 group-hover:translate-x-1"
            >
              →
            </span>
          </a>
        </div>
      </section>
    </main>
  );
}
