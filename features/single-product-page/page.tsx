"use client";

import Image from "next/image";
import Link from "next/link";
import { useProduct, type RelatedProduct } from "@/hooks/use-product";
import {
  CONTAINER,
  Eyebrow,
  META,
  QUIET_LINK,
} from "@/components/shared/section";
import { urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";
import ProductImages from "./components/product-images";
import ProductInfo from "./components/product-info";

const backLink = cn(META, QUIET_LINK, "hover:text-on-surface");

/**
 * The piece.
 *
 * Masthead (name, price, spec strip) → images beside a sticky details column →
 * the rest of its family. The price sits once, under the title, at every width,
 * which is what removed the old mobile/desktop split: there is no longer a
 * reason to reorder the page below `md`.
 */
export default function SingleProductPage({ slug }: { slug: string }) {
  const { product, related, loading, error } = useProduct(slug);

  if (loading) {
    return (
      <main className={cn(CONTAINER, "pt-16 pb-32")} aria-busy>
        <div className="h-3 w-32 bg-surface-container" />
        <div className="mt-10 h-12 w-2/3 bg-surface-container" />
        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="aspect-[4/5] w-full bg-surface-container-low lg:col-span-7" />
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="h-3 w-24 bg-surface-container" />
            <div className="h-3 w-40 bg-surface-container" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main
        className={cn(
          CONTAINER,
          "flex min-h-[60svh] flex-col items-start justify-center gap-6",
        )}
      >
        <h1 className="font-serif text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.05] tracking-[-0.025em] text-on-surface">
          Piece not found
        </h1>
        <p className="max-w-[46ch] leading-[1.7] text-on-surface-variant">
          This one may have been taken down, or the link is wrong.
        </p>
        <Link href="/products" className={backLink}>
          <span aria-hidden>←</span>
          Back to the catalogue
        </Link>
      </main>
    );
  }

  const price = getDisplayPrice(product);

  return (
    <main>
      {/* Masthead */}
      <div className={cn(CONTAINER, "pt-10 pb-12 md:pt-14 md:pb-16")}>
        <Link href="/products" className={backLink}>
          <span aria-hidden>←</span>
          Back to the catalogue
        </Link>

        <h1 className="mt-8 max-w-[24ch] font-serif text-[clamp(2.25rem,5.5vw,3.75rem)] leading-[1.04] tracking-[-0.025em] text-on-surface">
          {product.title}
        </h1>

        <p className="mt-6 font-serif text-[clamp(1.5rem,3vw,2.25rem)] leading-none text-primary tabular-nums">
          {price || "On request"}
        </p>

        {/* Spec strip — machine data, in mono, under one rule. */}
        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-outline-variant pt-6 sm:grid-cols-3">
          {product.category && (
            <div>
              <dt className={META}>Family</dt>
              <dd className="mt-2 text-sm text-on-surface">
                {product.category.title}
              </dd>
            </div>
          )}
          <div>
            <dt className={META}>
              Lead time
            </dt>
            <dd className="mt-2 text-sm text-on-surface">Made to order</dd>
          </div>
          <div>
            <dt className={META}>Method</dt>
            <dd className="mt-2 text-sm text-on-surface">Hand crochet</dd>
          </div>
        </dl>
      </div>

      {/* The piece itself. The details column stays put while the views scroll
          past it on desktop; on phones it simply follows them. */}
      <div className={cn(CONTAINER, "pb-24 md:pb-32")}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProductImages
              featuredImage={product.featured_image}
              gallery={product.gallery}
              title={product.title}
            />
          </div>
          <aside className="lg:col-span-5 lg:sticky lg:top-[calc(var(--nav-h)_+_3rem)] lg:self-start">
            <ProductInfo product={product} />
          </aside>
        </div>
      </div>

      {/* Somewhere to go from here — without this the page is a dead end. */}
      {related.length > 0 && (
        <section className="border-t border-outline-variant bg-surface-container-low py-20 md:py-24">
          <div className={CONTAINER}>
            <Eyebrow>
              More{" "}
              {product.category ? `in ${product.category.title}` : "pieces"}
            </Eyebrow>

            <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 md:gap-x-10">
              {related.map((item) => (
                <RelatedCard key={item._id} item={item} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </main>
  );
}

function RelatedCard({ item }: { item: RelatedProduct }) {
  const price = getDisplayPrice(item);
  const imageUrl = item.featured_image
    ? urlFor(item.featured_image).url()
    : null;

  return (
    <li>
      <Link href={`/products/${item.slug}`} className="group block">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-high">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={item.title}
              fill
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
              sizes="(max-width: 768px) 50vw, 30vw"
            />
          )}
        </div>
        <div className="mt-4 border-t border-outline-variant pt-4">
          <h3 className="line-clamp-3 font-serif text-lg leading-[1.2] tracking-[-0.01em] text-on-surface transition-colors duration-200 group-hover:text-primary sm:line-clamp-2 sm:text-xl">
            {item.title}
          </h3>
          <p className={cn(META, "mt-2 text-on-surface tabular-nums")}>
            {price || "On request"}
            {item.hasVariants && (
              <span className="text-on-surface-variant"> · variants</span>
            )}
          </p>
        </div>
      </Link>
    </li>
  );
}
