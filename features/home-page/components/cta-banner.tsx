import { META, Section } from "@/components/shared/section";
import { FB_LINK, madeWith } from "@/lib/constant";
import { cn } from "@/lib/utils";

/**
 * (05) The close. The one place on the site that changes ground entirely, which
 * is what makes it read as the end of the page. A heading, a sentence, and the
 * single link that matters — the underline is the whole interaction.
 */
export default function CtaBanner() {
  return (
    <Section className="bg-primary text-on-primary">
      <p className={cn(META, "text-on-primary/70")}>(05) — Say hello</p>

      <h2 className="mt-7 max-w-[24ch] font-serif text-[clamp(2.25rem,6vw,4rem)] leading-[1.04] tracking-[-0.025em]">
        Come say hi
      </h2>

      <div className="mt-10 flex flex-col gap-10 md:flex-row md:items-end md:justify-between md:gap-16">
        <p className="max-w-[46ch] leading-[1.7] text-on-primary/75">
          Orders, custom requests, and half-finished progress shots all live on
          the page. I answer everything myself.
        </p>

        <a
          href={FB_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex w-fit items-baseline gap-3 font-serif text-2xl tracking-[-0.01em] md:text-3xl"
        >
          <span className="border-b border-on-primary/40 pb-1 transition-colors duration-200 group-hover:border-on-primary">
            Message Barely Fairy
          </span>
          <span
            aria-hidden
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </a>
      </div>

      <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-7 border-t border-on-primary/20 pt-8 sm:grid-cols-4">
        {madeWith.map(([term, value]) => (
          <div key={term}>
            <dt className={cn(META, "text-on-primary/60")}>{term}</dt>
            <dd className="mt-2 text-sm text-on-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
