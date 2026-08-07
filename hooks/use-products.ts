import {useState, useEffect, useMemo} from "react";
import {client} from "@/sanity/client";
import type {Product} from "@/types/products";

/** 3 full rows of the 3-column catalogue grid. At 5 the last row was a stub and
 *  a small catalogue paginated for no reason. */
export const PAGE_SIZE = 9;

interface UseProductsFilters {
    categorySlug?: string | null;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
}

interface UseProductsReturn {
    products: Product[];
    loading: boolean;
    error: Error | null;
    currentPage: number;
    totalPages: number;
    /** Every match, not just this page — the catalogue reports its real size. */
    totalCount: number;
    goToPage: (page: number) => void;
}

export function useProducts(filters?: UseProductsFilters): UseProductsReturn {
    // Destructured to primitives so the effect depends on values, not on the
    // identity of a filters object that is rebuilt on every parent render.
    const categorySlug = filters?.categorySlug ?? null;
    const minPrice = filters?.minPrice ?? 0;
    const maxPrice = filters?.maxPrice ?? 1000;
    const search = filters?.search ?? "";

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    const totalPages = useMemo(
        () => Math.ceil(totalCount / PAGE_SIZE),
        [totalCount],
    );

    useEffect(() => {
        async function fetchProducts() {
            setLoading(true);
            try {
                const start = (currentPage - 1) * PAGE_SIZE;

                // Filter *shape* is interpolated; every filter *value* goes
                // through a GROQ param. A raw `"${search}"` here lets a quote
                // in the search box rewrite the query.
                const categoryFilter = categorySlug
                    ? `&& category->slug.current == $categorySlug`
                    : "";

                const hasMin = minPrice > 0;
                const hasMax = maxPrice < 1000;

                const priceFilter =
                    hasMin || hasMax
                        ? `&& (
              (!hasVariants && ${hasMin ? `price >= $minPrice` : "true"} && ${hasMax ? `price <= $maxPrice` : "true"}) ||
              (hasVariants && count(variants[${hasMin ? `price >= $minPrice` : "true"} && ${hasMax ? `price <= $maxPrice` : "true"}]) > 0)
            )`
                        : "";

                const searchFilter = search
                    ? `&& (title match $searchGlob || $search in tags)`
                    : "";

                const baseQuery = `*[_type == "product" ${categoryFilter} ${priceFilter} ${searchFilter}]`;

                const params = {
                    categorySlug,
                    minPrice,
                    maxPrice,
                    search,
                    searchGlob: `*${search}*`,
                };

                const [result, count] = await Promise.all([
                    client.fetch<Product[]>(
                        `
            ${baseQuery} | order(publishedAt desc) [${start}...${start + PAGE_SIZE + 1}] {
              _id, _type, title, slug, publishedAt,
              category->{_id, title, slug},
              hasVariants, variants, price,
              featured_image, tags, seo
            }
          `,
                        params,
                    ),
                    client.fetch<number>(`count(${baseQuery})`, params),
                ]);

                setProducts(result.slice(0, PAGE_SIZE));
                setTotalCount(count);
            } catch (e) {
                setError(e as Error);
            } finally {
                setLoading(false);
            }
        }

        fetchProducts();
    }, [currentPage, categorySlug, minPrice, maxPrice, search]);

    useEffect(() => {
        setCurrentPage(1);
    }, [categorySlug, minPrice, maxPrice, search]);

    function goToPage(page: number) {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    }

    return {products, loading, error, currentPage, totalPages, totalCount, goToPage};
}
