import Image from "next/image";
import { Eyebrow, Section, META } from "@/components/shared/section";
import { cn } from "@/lib/utils";

/**
 * (01) About, as a person rather than a set of statistics.
 *
 * One photograph, one paragraph in the display face, one signature. The
 * paragraph is held to about 34 characters a line so it reads as a pull quote at
 * every width, and the picture carries the weight the old animated background
 * type used to.
 */
export default function StudioNote({ imageUrl }: { imageUrl?: string }) {
  return (
    <Section>
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
        {imageUrl && (
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-container-low sm:aspect-[5/4] lg:col-span-5 lg:aspect-[4/5]">
            <Image
              src={imageUrl}
              alt="A finished piece from the studio"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 40vw"
            />
          </div>
        )}

        <div className={imageUrl ? "lg:col-span-7" : "lg:col-span-8"}>
          <Eyebrow>(01) — The studio</Eyebrow>

          <blockquote className="mt-8 max-w-[34ch] font-serif text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.28] tracking-[-0.015em] text-on-surface">
            I started crocheting because I wanted a flower that wouldn&apos;t
            die on my desk. Nine hundred stitches later I had one.{" "}
            <span className="text-primary italic">
              I&apos;ve been making them for other people ever since.
            </span>
          </blockquote>

          <div
            className={cn(
              META,
              "mt-10 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-outline-variant pt-5",
            )}
          >
            <span className="text-on-surface">Mary</span>
            <span>Founder, maker, packer</span>
          </div>
        </div>
      </div>
    </Section>
  );
}
