import { PortableText } from "@portabletext/react";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";
import ProductTags from "./product-tags";

interface ProductInfoProps {
  product: Product;
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const displayPrice = getDisplayPrice(product);

  return (
    <div className="flex flex-col gap-10">
      {displayPrice && (
        <div>
          <p className="mb-2 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            Price
          </p>
          <p className="font-serif text-[clamp(2rem,4vw,3rem)] leading-none tracking-[-0.02em] text-on-surface">
            {displayPrice}
          </p>
        </div>
      )}

      {/* §8.3 — variants as a zebra-striped readout, mono values stay aligned */}
      {product.hasVariants && !!product.variants?.length && (
        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            Variants
          </p>
          <div className="overflow-hidden rounded-sm border border-outline-variant">
            {product.variants.map((v, i) => (
              <div
                key={v.name}
                className={`flex items-center justify-between px-4 py-3 text-sm ${
                  i % 2
                    ? "bg-surface-container-low"
                    : "bg-surface-container-lowest"
                }`}
              >
                <span className="text-on-surface capitalize">{v.name}</span>
                <span className="font-mono text-on-surface tabular-nums">
                  ₱{v.price}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {product.description && (
        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            About this piece
          </p>
          <div className="prose prose-sm max-w-none text-on-surface-variant prose-headings:font-serif prose-headings:text-on-surface prose-p:leading-relaxed prose-p:text-on-surface-variant prose-strong:text-on-surface prose-a:text-primary prose-li:text-on-surface-variant">
            <PortableText value={product.description} />
          </div>
        </div>
      )}

      {!!product.tags?.length && (
        <div>
          <p className="mb-3 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase">
            Tagged
          </p>
          <ProductTags tags={product.tags} />
        </div>
      )}
    </div>
  );
}
