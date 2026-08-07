import type { MetadataRoute } from "next";
import { client } from "@/sanity/client";
import { SITE_URL as baseUrl } from "@/lib/constant";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, categories } = await client.fetch<{
    products: { slug: string; updated: string }[];
    categories: { slug: string }[];
  }>(`{
    "products": *[_type == "product" && defined(slug.current)] {
      "slug": slug.current, "updated": coalesce(_updatedAt, publishedAt)
    },
    "categories": *[_type == "category" && defined(slug.current)
      && count(*[_type == "product" && references(^._id)]) > 0] {
      "slug": slug.current
    }
  }`);

  const productUrls = products.map((p) => ({
    url: `${baseUrl}/products/${p.slug}`,
    lastModified: new Date(p.updated),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // /products?category=<slug> is the canonical filtered view, not a duplicate
  // of /products — the home page links straight into these.
  const categoryUrls = categories.map((c) => ({
    url: `${baseUrl}/products?category=${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/products`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...categoryUrls,
    ...productUrls,
  ];
}
