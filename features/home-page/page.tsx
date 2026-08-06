import type { Image as SanityImage } from "@sanity/types";
import { client, urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";
import Hero from "./components/hero";
import StudioNote from "./components/studio-note";
import FullBleed from "./components/full-bleed";
import SelectedWork, { type WorkItem } from "./components/selected-work";
import Categories, { type CategorySummary } from "./components/categories";
import Process from "./components/process";
import CtaBanner from "./components/cta-banner";

type WorkSource = Pick<
  Product,
  "_id" | "title" | "hasVariants" | "variants" | "price"
> & {
  slug: string;
  category?: string;
  featured_image: SanityImage;
};

type CategorySource = Omit<CategorySummary, "imageUrl"> & {
  image?: SanityImage;
};

interface HomeData {
  categories: CategorySource[];
  work: WorkSource[];
}

export default async function HomePage() {
  const { categories, work } = await client.fetch<HomeData>(`{
    "categories": *[_type == "category"] | order(title asc) {
      _id, title, "slug": slug.current,
      "count": count(*[_type == "product" && references(^._id)]),
      "image": *[_type == "product" && references(^._id) && defined(featured_image)]
        | order(publishedAt desc)[0].featured_image
    },
    "work": *[_type == "product" && defined(featured_image)]
      | order(publishedAt desc)[0...4] {
        _id, title, "slug": slug.current, price, hasVariants, variants,
        featured_image, "category": category->title
      }
  }`);

  const items: WorkItem[] = work.map((p) => ({
    _id: p._id,
    title: p.title,
    slug: p.slug,
    price: getDisplayPrice(p as unknown as Product),
    category: p.category,
    imageUrl: urlFor(p.featured_image).url(),
  }));

  const cats: CategorySummary[] = categories
    .filter((c) => c.count > 0)
    .map(({ image, ...c }) => ({
      ...c,
      imageUrl: image ? urlFor(image).url() : undefined,
    }));

  const hero = items[0]
    ? { url: items[0].imageUrl, title: items[0].title }
    : null;
  // Second piece carries the full-bleed band so it isn't the hero image twice.
  const band = items[1]?.imageUrl ?? items[0]?.imageUrl;

  return (
    <main>
      {/* Scenes: intro → studio → image band → work → families → process → contact */}
      <Hero image={hero} />
      <StudioNote />
      {band && <FullBleed imageUrl={band} word="stitch" />}
      <SelectedWork items={items} />
      <Categories categories={cats} />
      <Process />
      <CtaBanner />
    </main>
  );
}
