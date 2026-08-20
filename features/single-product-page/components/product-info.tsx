import { PortableText } from "@portabletext/react";
import { BUTTON, META } from "@/components/shared/section";
import { FB_LINK } from "@/lib/constant";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/products";

/**
 * The details column: variants, description, tags, and the one action.
 *
 * The price is not repeated here — it is stated once, in the masthead, directly
 * under the title where it belongs. This column is what you read after you have
 * decided to keep looking, and it ends with the message link because that is the
 * checkout on this site.
 */
export default function ProductInfo({ product }: { product: Product }) {
  return (
    <div className="flex flex-col gap-10">
      {product.hasVariants && !!product.variants?.length && (
        <div>
          <p className={META}>Variants</p>
          <dl className="mt-4">
            {product.variants.map((v) => (
              <div
                key={v.name}
                className="flex items-baseline justify-between gap-6 border-b border-outline-variant py-3"
              >
                <dt className="text-sm text-on-surface capitalize">{v.name}</dt>
                <dd className="font-mono text-sm text-on-surface tabular-nums">
                  ₱{v.price}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {product.description && (
        <div>
          <p className={META}>
            About this piece
          </p>
          <div className="prose prose-sm mt-4 max-w-[54ch] text-on-surface-variant prose-headings:font-serif prose-headings:text-on-surface prose-p:leading-[1.75] prose-p:text-on-surface-variant prose-strong:text-on-surface prose-a:text-primary prose-li:text-on-surface-variant">
            <PortableText value={product.description} />
          </div>
        </div>
      )}

      {!!product.tags?.length && (
        <div>
          <p className={META}>Tagged</p>
          <p className={cn(META, "mt-3 text-on-surface")}>
            {product.tags.join(" · ")}
          </p>
        </div>
      )}

      <div className="border-t border-outline-variant pt-8">
        <a
          href={FB_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className={BUTTON}
        >
          Message me about this piece
        </a>
        <p className="mt-4 max-w-[38ch] text-sm leading-[1.7] text-on-surface-variant">
          Made to order — tell me the colours or the occasion and I&apos;ll
          confirm the timing with you.
        </p>
      </div>
    </div>
  );
}
