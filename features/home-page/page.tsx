import type { Image as SanityImage } from "@sanity/types";
import { client, urlFor } from "@/sanity/client";
import { getDisplayPrice } from "@/lib/utils";
import type { Product } from "@/types/products";
import Hero from "./components/hero";
import StudioNote from "./components/studio-note";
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

interface HomeData {
  categories: CategorySummary[];
  work: WorkSource[];
}

/**
 * Five sections in normal document flow: cover → studio → work → families →
 * process → contact, numbered (01)–(05) in their mono eyebrows.
 *
 * There is no scroll machinery here any more. Every section is a plain server
 * component that sits still; the page separates them with whitespace and gives
 * the middle one a tonal band. Sections own their own vertical rhythm through
 * `<Section>`, so the composition is the same at every width.
 */
export default async function HomePage() {
  const { categories, work } = await client.fetch<HomeData>(`{
    "categories": *[_type == "category"] | order(title asc) {
      _id, title, "slug": slug.current,
      "count": count(*[_type == "product" && references(^._id)])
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
    price: getDisplayPrice(p),
    category: p.category,
    imageUrl: urlFor(p.featured_image).url(),
  }));

  const hero = items[0]
    ? { url: items[0].imageUrl, title: items[0].title }
    : null;
  // Second piece illustrates the studio note, so the hero image isn't shown twice.
  const studioImage = items[1]?.imageUrl ?? items[0]?.imageUrl;

  return (
    <main>
      <Hero image={hero} />
      <StudioNote imageUrl={studioImage} />
      <SelectedWork items={items} />
      <Categories categories={categories.filter((c) => c.count > 0)} />
      <Process />
      <CtaBanner />
    </main>
  );
}
