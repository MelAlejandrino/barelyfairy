import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The page's shared measure and rhythm.
 *
 * Every section on the site is this: one column, one horizontal measure, the
 * same vertical breathing room. Composition happens *inside* it — the wrapper
 * itself never decorates, never draws a rule, never adds a background unless a
 * caller asks for a tonal band.
 */

/** One horizontal measure for the whole site. Nothing sits outside it. */
export const CONTAINER = "mx-auto w-full max-w-6xl px-6 md:px-10";

/** Section rhythm. Sections separate with space, not with rules. */
export const SECTION_Y = "py-20 md:py-28 lg:py-32";

/** Machine data: counts, prices, categories, labels. */
export const META =
  "font-mono text-[11px] tracking-[0.08em] text-on-surface-variant uppercase";

/** A text link that states itself with an underline on hover, nothing more. */
export const QUIET_LINK =
  "inline-flex items-baseline gap-2 border-b border-transparent pb-0.5 transition-colors duration-200 hover:border-current";

/** The one filled control. Rectangular, no shadow, no scale. */
export const BUTTON =
  "inline-flex items-center justify-center rounded-sm bg-primary px-6 py-3 text-sm text-on-primary transition-colors duration-200 hover:bg-primary-container";

export function Section({
  id,
  className,
  innerClassName,
  children,
}: {
  id?: string;
  /** Tonal band or spacing override. */
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn(SECTION_Y, className)}>
      <div className={cn(CONTAINER, innerClassName)}>{children}</div>
    </section>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <p className={cn(META, className)}>{children}</p>;
}

/**
 * Eyebrow → heading → supporting line, over a single hairline. That rule is the
 * one per section, and it separates the heading from the content it introduces —
 * rather than fencing every section off from the next.
 */
export function SectionHead({
  eyebrow,
  title,
  lede,
  action,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lede?: string;
  /** Optional trailing link, aligned to the heading's baseline on desktop. */
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <header
      className={cn("border-b border-outline-variant pb-8 md:pb-10", className)}
    >
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-12">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-5 max-w-2xl font-serif text-[clamp(1.875rem,4.5vw,3rem)] leading-[1.06] tracking-[-0.02em] text-on-surface">
            {title}
          </h2>
        </div>
        {action && (
          <Link
            href={action.href}
            className={cn(META, QUIET_LINK, "shrink-0 hover:text-on-surface")}
          >
            {action.label}
            <span aria-hidden>→</span>
          </Link>
        )}
      </div>
      {lede && (
        <p className="mt-6 max-w-[54ch] leading-[1.7] text-on-surface-variant">
          {lede}
        </p>
      )}
    </header>
  );
}
