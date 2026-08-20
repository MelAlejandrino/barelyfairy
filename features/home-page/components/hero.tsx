import Image from "next/image";
import Link from "next/link";
import {
  BUTTON,
  CONTAINER,
  Eyebrow,
  META,
  QUIET_LINK,
} from "@/components/shared/section";
import { FB_LINK, madeWith } from "@/lib/constant";
import { cn } from "@/lib/utils";

interface HeroProps {
  /** Most recent piece — the hero's one image. */
  image?: { url: string; title: string } | null;
}

/**
 * The cover.
 *
 * Four things, in reading order: who this is, what she makes, where to go next,
 * and one photograph of the actual work. Impact comes from the measure — a 7/5
 * split, a display line held to five words, and a lot of paper around both. It
 * does not move at all: there is no entrance animation anywhere on the site.
 */
export default function Hero({ image }: HeroProps) {
  return (
    <section className="pt-16 pb-20 md:pt-24 md:pb-28 lg:pt-28">
      <div className={CONTAINER}>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-7">
            <Eyebrow>Barely Fairy — Crochet studio, Philippines</Eyebrow>

            <h1 className="mt-7 font-serif text-[clamp(2.75rem,7vw,4.75rem)] leading-[1.02] tracking-[-0.025em] text-on-surface">
              Handmade
              <span className="block text-primary italic">by Mary</span>
            </h1>

            <p className="mt-8 max-w-[46ch] text-lg leading-[1.7] text-on-surface-variant">
              Flowers that never wilt, small creatures with opinions, and the
              kind of keychain you actually notice. Worked stitch by stitch, by
              me, after you ask for it.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/products" className={BUTTON}>
                See the catalogue
              </Link>
              <a
                href={FB_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(META, QUIET_LINK, "hover:text-on-surface")}
              >
                Message me
                <span aria-hidden>→</span>
              </a>
            </div>
          </div>

          {image && (
            <figure className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low">
                <Image
                  src={image.url}
                  alt={image.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  priority
                />
              </div>
              <figcaption
                className={cn(
                  META,
                  "mt-4 flex items-baseline gap-3 border-t border-outline-variant pt-4",
                )}
              >
                <span className="text-on-surface-variant">Latest</span>
                <span className="text-on-surface">{image.title}</span>
              </figcaption>
            </figure>
          )}
        </div>

        {/* The colophon. Facts about how the studio works, set as data rather
            than as four little cards. */}
        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-outline-variant pt-8 sm:grid-cols-4 md:mt-20">
          {madeWith.map(([term, value]) => (
            <div key={term}>
              <dt className={META}>{term}</dt>
              <dd className="mt-2 text-sm text-on-surface">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
