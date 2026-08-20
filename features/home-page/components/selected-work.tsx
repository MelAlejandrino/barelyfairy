import Image from "next/image";
import Link from "next/link";
import { META, Section, SectionHead } from "@/components/shared/section";
import { cn } from "@/lib/utils";

export interface WorkItem {
  _id: string;
  title: string;
  slug: string;
  price: string;
  category?: string;
  imageUrl: string;
}

/**
 * (02) The work, given the room to be the point of the page.
 *
 * Two columns, one aspect ratio, one rule under each piece. This used to be a
 * pinned side-scrolling shelf; the pieces now simply sit on the page at a size
 * worth looking at. The only interaction is the 2% image scale and the title
 * taking the accent colour — enough to say the whole block is one link.
 */
export default function SelectedWork({ items }: { items: WorkItem[] }) {
  if (items.length === 0) return null;

  return (
    <Section id="work">
      <SectionHead
        eyebrow="(02) — Selected pieces"
        title="Recently finished"
        action={{ href: "/products", label: "All pieces" }}
      />

      <ul className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 md:mt-16 md:gap-y-20">
        {items.map((item, i) => (
          <li key={item._id}>
            <Link href={`/products/${item.slug}`} className="group block">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  sizes="(max-width: 640px) 100vw, 45vw"
                />
              </div>

              <div className="mt-5 flex items-baseline justify-between gap-6 border-t border-outline-variant pt-4">
                <div className="min-w-0">
                  <p className={META}>
                    <span className="tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {item.category && ` · ${item.category}`}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl leading-[1.15] tracking-[-0.01em] text-on-surface transition-colors duration-200 group-hover:text-primary md:text-[1.75rem]">
                    {item.title}
                  </h3>
                </div>
                <p
                  className={cn(
                    "shrink-0 font-mono text-sm text-on-surface tabular-nums",
                  )}
                >
                  {item.price}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
