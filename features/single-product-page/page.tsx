"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useProduct, type RelatedProduct } from "@/hooks/use-product";
import {
  Drift,
  Parallax,
  ScrubIn,
  ScrubLine,
  useDesktop,
} from "@/components/shared/scroll";
import { urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import { FB_LINK } from "@/lib/constant";
import ProductImages from "./components/product-images";
import ProductInfo from "./components/product-info";

interface SingleProductPageProps {
  slug: string;
}

const backLink =
  "group/back inline-flex w-fit items-center gap-2 font-mono text-[11px] tracking-[0.05em] uppercase text-on-surface-variant transition-colors hover:text-on-surface";

export default function SingleProductPage({ slug }: SingleProductPageProps) {
  const { product, related, loading, error } = useProduct(slug);
  const desktop = useDesktop();

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-6 pt-24 pb-24">
        <div className="h-4 w-32 animate-pulse bg-surface-container-high" />
        <div className="mt-10 h-24 w-3/4 animate-pulse bg-surface-container-high" />
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="aspect-[4/5] w-full animate-pulse rounded-sm bg-surface-container-low" />
          <div className="flex flex-col gap-4">
            <div className="h-4 w-24 animate-pulse bg-surface-container-high" />
            <div className="h-4 w-40 animate-pulse bg-surface-container-high" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto flex min-h-[70svh] w-full max-w-7xl flex-col items-start justify-center gap-6 px-6">
        <h1 className="font-serif text-[clamp(2.5rem,9vw,7rem)] leading-[0.9] tracking-[-0.03em] text-on-surface">
          Piece not found
        </h1>
        <p className="max-w-md text-on-surface-variant">
          This one may have been taken down, or the link is wrong.
        </p>
        <Link href="/products" className={backLink}>
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
          Back to the catalogue
        </Link>
      </main>
    );
  }

  const price = getDisplayPrice(product);

  return (
    <main>
      {/* Scene 1 — masthead. The title is the hero, not the photograph. */}
      <section className="relative overflow-hidden px-6 pt-16 pb-12 md:pt-24">
        <Drift
          distance={-160}
          className="pointer-events-none absolute inset-x-0 top-[30%] z-0 select-none"
        >
          <span
            aria-hidden
            className="block font-serif text-[20vw] leading-none whitespace-nowrap text-on-surface/[0.05]"
          >
            {product.title} · {product.title} ·
          </span>
        </Drift>

        <div className="relative z-10 mx-auto w-full max-w-7xl">
          <Link href="/products" className={backLink}>
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover/back:-translate-x-1"
              strokeWidth={1.5}
            />
            Back to the catalogue
          </Link>

          <h1 className="mt-10 font-serif text-[clamp(2.75rem,10vw,8rem)] leading-[0.88] tracking-[-0.03em] text-on-surface">
            <ScrubLine>{product.title}</ScrubLine>
          </h1>

          <ScrubIn index={1}>
            {/* Spec strip — §8.5, machine data in mono */}
            <dl className="mt-8 flex flex-wrap items-baseline gap-x-10 gap-y-3 border-t border-outline-variant pt-5 font-mono text-[11px] tracking-[0.05em] uppercase">
              {product.category && (
                <div className="flex items-baseline gap-2">
                  <dt className="text-on-surface-variant/70">Family</dt>
                  <dd className="text-on-surface">{product.category.title}</dd>
                </div>
              )}
              {/* Desktop only. On mobile the serif price is the very next thing
                  on the page, and stating it twice a few lines apart reads as a
                  mistake rather than as a spec readout. */}
              <div className="hidden items-baseline gap-2 md:flex">
                <dt className="text-on-surface-variant/70">Price</dt>
                <dd className="text-on-surface">{price || "On request"}</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-on-surface-variant/70">Lead time</dt>
                <dd className="text-on-surface">Made to order</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="text-on-surface-variant/70">Method</dt>
                <dd className="text-on-surface">Hand crochet</dd>
              </div>
            </dl>
          </ScrubIn>
        </div>
      </section>

      {/*
        Scene 2 — the piece.

        Desktop is unchanged: images scroll past a sticky spec column. Mobile is a
        different order rather than the same grid collapsed, because collapsing it
        put the entire image stack between the title and the price. Price sits
        directly under the masthead, then the rail, then the rest.
      */}
      {desktop ? (
        <section className="mx-auto grid w-full max-w-7xl grid-cols-12 gap-16 px-6 pb-32">
          <div className="col-span-7">
            <ProductImages
              featuredImage={product.featured_image}
              gallery={product.gallery}
              title={product.title}
            />
          </div>
          <div className="col-span-5">
            <div className="sticky top-[calc(var(--nav-h)_+_3rem)]">
              <ProductInfo product={product} />
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto w-full max-w-7xl px-6 pb-24">
          <ProductInfo product={product} only="price" />
          <div className="mt-8">
            <ProductImages
              featuredImage={product.featured_image}
              gallery={product.gallery}
              title={product.title}
            />
          </div>
          <div className="mt-12">
            <ProductInfo product={product} only="details" />
          </div>
        </section>
      )}

      {/* Scene 3 — the rest of the family. Without this the page is a dead end:
          back, or leave for Facebook. "Discovery over search" needs somewhere
          to go from here. */}
      {related.length > 0 && (
        <section className="border-t border-outline-variant bg-surface-container-low py-20">
          <div className="mx-auto w-full max-w-7xl px-6">
            <ScrubIn>
              <p className="mb-10 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
                More {product.category ? `in ${product.category.title}` : "pieces"}
              </p>
            </ScrubIn>
          </div>

          {/* Native scroll-snap rail — no pinning here, this is a footer aside
              and hijacking scroll for it would be out of proportion.

              `scroll-px-6` is what stops the cards reading as cut off on both
              sides: snap positions ignore the container's padding, so without it
              a snapped card sits flush against the viewport edge rather than on
              the page's gutter line, and the first and last look sliced. */}
          <ul className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 md:gap-8">
            {related.map((item, i) => (
              <RelatedCard key={item._id} item={item} index={i} />
            ))}
          </ul>
        </section>
      )}

      {/* Scene 4 — closing */}
      <section className="relative overflow-hidden bg-primary px-6 py-24 text-on-primary">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
          <Parallax distance={30}>
            <p className="font-mono text-[11px] tracking-[0.05em] text-on-primary/60 uppercase">
              Want this one?
            </p>
          </Parallax>
          <a
            href={FB_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="group/hi inline-flex w-fit items-baseline gap-4 font-serif text-[clamp(2rem,7vw,5rem)] leading-[0.95] tracking-[-0.03em]"
          >
            <span className="relative">
              Message me about it
              <span className="absolute -bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/hi:scale-x-100" />
            </span>
            <ArrowUpRight
              className="h-7 w-7 shrink-0 transition-transform duration-500 group-hover/hi:translate-x-1 group-hover/hi:-translate-y-1 md:h-10 md:w-10"
              strokeWidth={1}
            />
          </a>
          <Link
            href="/products"
            className="font-mono text-[11px] tracking-[0.05em] text-on-primary/60 uppercase transition-colors hover:text-on-primary"
          >
            ← Or keep browsing the catalogue
          </Link>
        </div>
      </section>
    </main>
  );
}

function RelatedCard({ item, index }: { item: RelatedProduct; index: number }) {
  const price = getDisplayPrice(item);
  const imageUrl = item.featured_image
    ? urlFor(item.featured_image).url()
    : null;

  return (
    // 72vw on phones, not 62 — a two-line serif title needs the width, and the
    // remaining peek still says the rail scrolls.
    <li className="w-[72vw] shrink-0 snap-start sm:w-[38vw] md:w-[22vw]">
      <Link href={`/products/${item.slug}`} className="group/rel block">
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-surface-container-high">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={item.title}
              fill
              className="object-cover saturate-[0.94] contrast-[1.03] transition-transform duration-700 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover/rel:scale-[1.04]"
              sizes="(max-width: 640px) 72vw, (max-width: 768px) 38vw, 22vw"
            />
          )}
        </div>
        <div className="flex items-start gap-3 pt-4">
          <span className="shrink-0 pt-1 font-mono text-[11px] text-on-surface-variant tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            {/* Serif and two lines, matching the catalogue card — `truncate` on a
                14px sans label was where the identity went missing. */}
            <h3 className="line-clamp-2 font-serif text-lg leading-[1.15] tracking-[-0.01em] text-on-surface transition-colors group-hover/rel:text-primary-container">
              {item.title}
            </h3>
            <p className="mt-1.5 font-mono text-xs text-on-surface-variant tabular-nums">
              {price || "On request"}
              {item.hasVariants && (
                <span className="text-on-surface-variant/70"> · variants</span>
              )}
            </p>
          </div>
        </div>
      </Link>
    </li>
  );
}
