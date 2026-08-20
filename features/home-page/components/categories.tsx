import Link from "next/link";
import { META, Section, SectionHead } from "@/components/shared/section";
import { cn } from "@/lib/utils";

export interface CategorySummary {
  _id: string;
  title: string;
  slug: string;
  count: number;
}

/**
 * (03) What I make, as an index.
 *
 * Three or four families, each a row: number, name, how many pieces are in it.
 * No cards, no thumbnails, no cursor-tracked preview — the names are the largest
 * thing here and the count is the only other fact worth stating. Hovering moves
 * the arrow, not the row.
 */
export default function Categories({
  categories,
}: {
  categories: CategorySummary[];
}) {
  if (categories.length === 0) return null;

  return (
    <Section id="make">
      <SectionHead
        eyebrow="(03) — What I make"
        title="Pick a family and I'll show you everything in it"
      />

      <ul className="mt-4">
        {categories.map((cat, i) => (
          <li key={cat._id} className="border-b border-outline-variant">
            <Link
              href={`/products?category=${cat.slug}`}
              className="group flex items-baseline gap-5 py-7 md:gap-10 md:py-9"
            >
              <span
                className={cn(META, "w-6 shrink-0 tabular-nums md:w-8")}
                aria-hidden
              >
                {String(i + 1).padStart(2, "0")}
              </span>

              <h3 className="min-w-0 flex-1 font-serif text-[clamp(1.5rem,3.5vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-on-surface transition-colors duration-200 group-hover:text-primary">
                {cat.title}
              </h3>

              <span className={cn(META, "shrink-0 tabular-nums")}>
                {cat.count} {cat.count === 1 ? "piece" : "pieces"}
              </span>

              <span
                aria-hidden
                className="shrink-0 text-on-surface-variant transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary"
              >
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
