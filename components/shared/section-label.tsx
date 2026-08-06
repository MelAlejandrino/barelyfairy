import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

/** label-technical: Geist Mono 12/16, +0.02em. Used for metadata and counts. */
export default function SectionLabel({
  children,
  className,
}: SectionLabelProps) {
  return (
    <p
      className={cn(
        "font-mono text-xs font-medium tracking-[0.02em] text-on-surface-variant uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}
