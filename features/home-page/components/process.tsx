import { META, Section, SectionHead } from "@/components/shared/section";
import { cn } from "@/lib/utils";

const steps = [
  {
    n: "01",
    title: "Find a piece",
    body: "Browse the catalogue, or tell me what you had in mind. Custom is normal here.",
  },
  {
    n: "02",
    title: "I start it",
    body: "Nothing is pre-made. Small pieces take days, bigger ones take a week or two.",
  },
  {
    n: "03",
    title: "It goes to you",
    body: "Packed by hand, with a note, shipped anywhere in the Philippines.",
  },
];

/**
 * (04) How ordering works — three steps, on a tonal band so the middle of the
 * page has a change of ground without a new colour. Each step is a numbered
 * column under a hairline: no boxes, no icons, no shadows.
 */
export default function Process() {
  return (
    <Section className="bg-surface-container-low">
      <SectionHead
        eyebrow="(04) — How it works"
        title="No cart. Just a message."
        lede="Everything is made after you order it, which is why this is a conversation rather than a checkout."
      />

      <ol className="mt-12 grid gap-x-10 gap-y-10 md:mt-16 md:grid-cols-3">
        {steps.map((step) => (
          <li key={step.n} className="border-t border-outline-variant pt-5">
            <span className={cn(META, "text-primary tabular-nums")}>
              {step.n}
            </span>
            <h3 className="mt-4 font-serif text-2xl leading-[1.15] tracking-[-0.01em] text-on-surface">
              {step.title}
            </h3>
            <p className="mt-3 max-w-[38ch] text-sm leading-[1.7] text-on-surface-variant">
              {step.body}
            </p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
