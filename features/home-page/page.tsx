import type { Image as SanityImage } from "@sanity/types";
import { client, urlFor } from "@/sanity/client";
import { Curtain } from "@/components/shared/scroll";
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
    price: getDisplayPrice(p),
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
    /**
     * Sections overlap by exactly one stage height, so each one takes the top
     * the moment the scene above it completes — no screenful of emptied-out
     * stage scrolling past in between.
     *
     * The arithmetic, because it is easy to break: a `Scene` of length L pins
     * its stage for (L-1) screens of scroll. Pulling the next section up by one
     * stage height puts its top edge exactly (L-1) screens below the fold, so it
     * reaches the top precisely as the scene above ends. Three consequences, all
     * load-bearing:
     *
     *   - **Every scene needs `length >= 2`.** At length 1.6 the next section's
     *     top would start above the fold and cover the stage from frame one.
     *   - **Every stage needs an opaque background.** It paints over a live
     *     section, and later siblings paint on top at equal z-index.
     *   - **Each overlap is wrapped in `<Curtain>`.** Left in flow, a section
     *     covers the one above it *linearly across the whole scene* — half the
     *     screen gone at halfway — which cuts off content still arriving.
     *     `Curtain` holds it at the fold until the scene above is done, then
     *     wipes it up. Anything that plays in a scene must finish by the next
     *     one's `hold`.
     */
    <main className="[&>*:not(:first-child)]:-mt-[calc(100svh_-_var(--nav-h))]">
      {/* Scenes: intro → studio → image band → work → families → process → contact */}
      <Hero image={hero} />
      <Curtain>
        <StudioNote />
      </Curtain>
      {band && (
        <Curtain>
          <FullBleed imageUrl={band} word="stitch" />
        </Curtain>
      )}
      <Curtain>
        <SelectedWork items={items} />
      </Curtain>
      <Curtain>
        <Categories categories={cats} />
      </Curtain>
      <Curtain>
        <Process />
      </Curtain>
      <Curtain>
        <CtaBanner />
      </Curtain>
    </main>
  );
}
