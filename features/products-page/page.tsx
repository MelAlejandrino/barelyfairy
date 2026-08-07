"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { PAGE_SIZE, useProducts } from "@/hooks/use-products";
import ProductCard, { FeaturedProductCard } from "./components/product-card";
import ProductSearch from "./components/product-search";
import ProductFilters, { PRICE_BANDS } from "./components/product-filters";
import CatalogueOutro from "./components/catalogue-outro";
import PinnedRows from "./components/pinned-rows";
import {
  CURTAIN_HOLD,
  Curtain,
  Scene,
  SceneLayer,
  ScrubIn,
  useDesktop,
} from "@/components/shared/scroll";
import { FB_LINK } from "@/lib/constant";
import { cn } from "@/lib/utils";

/** Two up on phones, three from md. */
const GRID =
  "grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 md:gap-x-10 md:gap-y-14";

/** Staggered column tops, for the free-scrolling layout only — an aligned 3-up
 *  grid of identical cards is the template look PRODUCT.md rejects. The pinned
 *  stage can't use them: rows have to align to advance cleanly. */
function offset(i: number) {
  return cn(i % 3 === 1 && "md:mt-20", i % 3 === 2 && "md:mt-10");
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// A button is a real object, so this one keeps its rule — unlike the filters,
// which are text and shouldn't have been boxed.
const pageButton =
  "cursor-pointer rounded-sm border border-outline-variant px-5 py-2.5 font-mono text-[11px] tracking-[0.05em] uppercase text-on-surface transition-colors hover:border-outline hover:bg-surface-container-low disabled:pointer-events-none disabled:opacity-35";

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

  // Pacing for the pinned list. The lead piece spans two columns, so it costs
  // two cells. Travel itself is measured inside PinnedRows — this only decides
  // what a row advance is worth in scroll.
  const desktop = useDesktop();
  const reduced = useReducedMotion();
  const cols = desktop ? 3 : 2;
  const rows = Math.max(1, Math.ceil((products.length + 1) / cols));
  // (L-1) has to cover the row travel *plus* the tail Scene reserves for the
  // outro's wipe. Same formula SelectedWork uses for its measured track.
  const listLength = Math.min(
    6,
    Math.max(2, 1 + (rows - 1) * 0.9 + (1 - CURTAIN_HOLD)),
  );

  const filtersBar = (
    <div className="shrink-0 border-b border-outline-variant pb-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-10">
        <ProductFilters
          selectedCategory={category}
          onCategoryChange={setCategory}
          bandId={bandId}
          onBandChange={setBandId}
          onClearFilters={clearFilters}
        />
        <div className="lg:w-56 lg:shrink-0">
          <ProductSearch value={search} onChange={setSearch} />
        </div>
      </div>
    </div>
  );

  // The count is the section's heading — it states what the filters just did,
  // and `aria-live` means a screen reader hears the result of a filter change
  // instead of silence.
  const countLine = (
    <p
      aria-live="polite"
      className="shrink-0 py-5 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums"
    >
      {loading
        ? "Counting"
        : `${String(totalCount).padStart(2, "0")} ${totalCount === 1 ? "piece" : "pieces"}`}
      {!loading && totalPages > 1 && (
        <span className="text-on-surface-variant/60">
          {" · "}page {currentPage} of {totalPages}
        </span>
      )}
    </p>
  );

  const errorBox = (
    <div
      role="alert"
      className="max-w-md rounded-sm bg-error-container p-5 text-on-error-container"
    >
      <p className="font-serif text-2xl">That didn&apos;t load</p>
      <p className="mt-2 text-sm">
        The catalogue didn&apos;t come back. Reload the page, or message me and
        I&apos;ll send you photos directly.
      </p>
    </div>
  );

  const skeleton = (
    <div className={GRID}>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i}>
          {/* Shaped like the real card, so nothing jumps when it lands. */}
          <div className="aspect-[4/5] w-full animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
          <div className="mt-4 h-4 w-2/3 animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
          <div className="mt-2 h-3 w-1/3 animate-pulse rounded-sm bg-surface-container-low motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );

  // An empty catalogue is the moment a custom order is most likely, so the dead
  // end is where the offer belongs.
  const emptyState = (
    <div className="max-w-lg py-10">
      <p className="font-serif text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] tracking-[-0.02em] text-on-surface">
        Nothing matches that
      </p>
      <p className="mt-4 leading-relaxed text-on-surface-variant">
        {hasFilters
          ? "Try a wider price, or a different kind of piece."
          : "There's nothing in the catalogue under that search."}
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="cursor-pointer rounded-sm bg-primary px-6 py-3 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container active:scale-[0.98]"
          >
            Show everything
          </button>
        )}
        <a
          href={FB_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="group/ask inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase transition-colors hover:text-on-surface"
        >
          Ask me for something custom
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-500 group-hover/ask:translate-x-1 group-hover/ask:-translate-y-1"
            strokeWidth={1.5}
          />
        </a>
      </div>
    </div>
  );

  /**
   * `staggered` is off on the pinned stage, and both halves of that matter.
   * `ScrubIn` is element-crossing, so inside a pinned stage its progress never
   * advances and it freezes part-revealed; and the offset column tops break the
   * row alignment the row-by-row advance depends on.
   */
  const cards = (staggered: boolean) => (
    <div className={GRID}>
      {products.map((product, i) => {
        const number = (currentPage - 1) * PAGE_SIZE + i + 1;
        const card =
          i === 0 ? (
            <FeaturedProductCard product={product} number={number} />
          ) : (
            <ProductCard product={product} number={number} />
          );

        if (!staggered) {
          return (
            <div
              key={product._id}
              className={i === 0 ? "col-span-2" : undefined}
            >
              {card}
            </div>
          );
        }

        return (
          <ScrubIn
            key={product._id}
            index={i % 3}
            className={cn(i === 0 && "col-span-2", i > 1 && offset(i))}
          >
            {card}
          </ScrubIn>
        );
      })}
    </div>
  );

  const pager =
    totalPages > 1 && !loading ? (
      <nav
        aria-label="Catalogue pages"
        className="mt-5 flex shrink-0 items-baseline justify-between gap-6 border-t border-outline-variant pt-5"
      >
        <button
          type="button"
          className={pageButton}
          disabled={currentPage === 1}
          onClick={() => goToPage(currentPage - 1)}
        >
          ← Previous
        </button>
        <span className="font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase tabular-nums">
          {String(currentPage).padStart(2, "0")} /{" "}
          {String(totalPages).padStart(2, "0")}
        </span>
        <button
          type="button"
          className={pageButton}
          disabled={currentPage === totalPages}
          onClick={() => goToPage(currentPage + 1)}
        >
          Next →
        </button>
      </nav>
    ) : null;

  /** Drifting oversized type behind the cards. `SceneLayer`, not `Drift`: the
   *  element-crossing primitives freeze inside a pinned stage. */
  const decor = (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-[38%] z-0 select-none"
    >
      <SceneLayer x={[200, -200]} className="w-max">
        <span className="block font-serif text-[20vw] leading-none whitespace-nowrap text-on-surface/[0.05]">
          made to order · made to order ·
        </span>
      </SceneLayer>
    </div>
  );

  /** Whatever replaces the grid, when there is no grid to show. */
  const fallback = error
    ? errorBox
    : loading
      ? skeleton
      : products.length === 0
        ? emptyState
        : null;

  return (
    <main>
      {/* The pinned masthead. `handover` is on and length is 2.5, matching the
          home scenes: the catalogue below is pulled up over this stage by one
          stage height, so the track has to carry the composition *and* the wipe.
          At 1.5 the reserved tail would leave the departure 20svh to play in. */}
      <Scene length={2.5} stageClassName="flex items-end px-6 pb-16">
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

        {/*
          Arrival on load (`animate-rise`, on the content and never on a
          SceneLayer), and the stage then simply *holds* while it is pinned.

          These layers used to carry `opacity={[1, 0]}`. The masthead was
          therefore fully gone about 56svh in, so scrolling back up meant looking
          at a blank stage until you reached the very top of the page — the
          heading only existed at scroll 0. It has no reason to fade: the
          catalogue's Curtain wipes over it, so the cover *is* the exit. What is
          left is a slow parallax drift, which keeps the type legible for the
          whole pin and reads the same in both directions.
        */}
        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <SceneLayer range={[0, 1]} y={[0, -28]} className="mb-8">
            <p className="animate-rise font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase [animation-delay:80ms] motion-reduce:animate-none">
              Barely Fairy — Index
            </p>
          </SceneLayer>

          {/* Keyed on the heading so switching category replays the rise — the
              new name arrives rather than swapping in place. */}
          <SceneLayer range={[0, 1]} y={[0, 40]}>
            <h1
              key={heading}
              className="animate-rise font-serif text-[clamp(2.75rem,10vw,8rem)] leading-[0.88] tracking-[-0.03em] text-on-surface capitalize [animation-delay:160ms] motion-reduce:animate-none"
            >
              {heading}
            </h1>
          </SceneLayer>

          <SceneLayer range={[0, 1]} y={[0, 18]}>
            <p className="mt-8 max-w-md animate-rise leading-relaxed text-on-surface-variant [animation-delay:420ms] motion-reduce:animate-none">
              Each one is made after you order it, so nothing here is sitting in
              a box. Take your time.
            </p>
          </SceneLayer>
        </div>
      </Scene>

      {/*
        The handover, exactly as the home page does it: the catalogue is pulled up
        by one stage height and held at the fold by a Curtain, so it rises over
        the masthead and takes the top as that scene finishes — rather than the
        masthead emptying out and a screen of nothing scrolling past.

        Two things are load-bearing here. `relative` and a z-index, or an
        unpositioned block would paint *under* the masthead's stage. And the
        opaque background goes on the stage inside, not on this wrapper — the
        wrapper holds the layout slot while the inner element is the one that
        translates, so a background out here would sit still while the content
        slid over it.
      */}
      <Curtain className="relative z-10 -mt-[calc(100svh_-_var(--nav-h))]">
        {reduced ? (
          /* No pin, and the filter bar goes back to being sticky. Taking the
             scroller over is the specific thing this setting asks you not to
             do. */
          <>
            <div className="sticky top-[var(--nav-h)] z-30 bg-surface">
              <div className="mx-auto w-full max-w-7xl px-6 pt-5">
                {filtersBar}
              </div>
            </div>
            <section className="mx-auto w-full max-w-7xl bg-surface px-6 pb-24">
              {countLine}
              {fallback ?? cards(true)}
              {pager}
            </section>
          </>
        ) : (
          /*
            The pinned index. The filters live *inside* the stage rather than
            sticking to the viewport: two elements pinned at `top-[var(--nav-h)]`
            occupy the same space, and the bar's z-30 would paint over the top of
            the stage. Inside the stage they stay visible for the whole list
            anyway, which is what sticky was for.
          */
          <Scene
            length={listLength}
            stageClassName="flex flex-col bg-surface px-6 pt-6 pb-8"
          >
            {decor}
            <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col">
              {filtersBar}
              {countLine}
              {fallback ? (
                <div className="min-h-0 flex-1">{fallback}</div>
              ) : (
                <PinnedRows rows={rows}>{cards(false)}</PinnedRows>
              )}
              {pager}
            </div>
          </Scene>
        )}
      </Curtain>

      {/* Curtained now that the list above is a pinned stage — the handover only
          works between pinned stages, which is why this used to sit in normal
          flow. `handover={false}` stays inside the outro: nothing is stacked
          over *it*, and the footer follows outside <main>. */}
      {!loading && (
        <Curtain className="relative z-20 -mt-[calc(100svh_-_var(--nav-h))]">
          <CatalogueOutro />
        </Curtain>
      )}
    </main>
  );
}
