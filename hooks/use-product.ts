import {useState, useEffect} from "react";
import type {Image} from "@sanity/types";
import {client} from "@/sanity/client";
import type {Product, ProductVariant} from "@/types/products";

/** Just enough of a product to draw a card. */
export interface RelatedProduct {
    _id: string;
    title: string;
    slug: string;
    price?: number;
    hasVariants: boolean;
    variants?: ProductVariant[];
    featured_image?: Image;
}

interface UseProductReturn {
    product: Product | null;
    related: RelatedProduct[];
    loading: boolean;
    error: Error | null;
}

interface ProductResult extends Product {
    related?: RelatedProduct[];
}

export function useProduct(slug: string): UseProductReturn {
    const [product, setProduct] = useState<Product | null>(null);
    const [related, setRelated] = useState<RelatedProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        async function fetchProduct() {
            setLoading(true);
            try {
                // Siblings come back in the same round trip. Inside the
                // projection `^` is the product document, so `^.category._ref`
                // is the raw reference — not the `category->` expansion above it.
                const result = await client.fetch<ProductResult | null>(
                    `
          *[_type == "product" && slug.current == $slug][0] {
            _id, _type, title, slug, publishedAt,
            category->{_id, title, slug},
            hasVariants, variants, price,
            featured_image, gallery, description, tags, seo,
            "related": *[
              _type == "product"
              && _id != ^._id
              && category._ref == ^.category._ref
              && defined(featured_image)
            ] | order(publishedAt desc)[0...6] {
              _id, title, "slug": slug.current,
              price, hasVariants, variants, featured_image
            }
          }
        `,
                    {slug},
                );
                setProduct(result);
                setRelated(result?.related ?? []);
            } catch (e) {
                setError(e as Error);
            } finally {
                setLoading(false);
            }
        }

        fetchProduct();
    }, [slug]);

    return {product, related, loading, error};
}
