"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { CONTAINER, META } from "./section";

const links = [
  { href: "/", label: "Studio" },
  { href: "/products", label: "Catalogue" },
];

/**
 * Sticky, opaque, one hairline. No blur, no glass, no shrink-on-scroll — the
 * navigation is a wayfinding strip, not part of the composition. The active page
 * is stated with colour and a rule, the same vocabulary the catalogue filters
 * use for a selected option.
 */
export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 h-[var(--nav-h)] border-b border-outline-variant bg-surface">
      <div
        className={cn(CONTAINER, "flex h-full items-center justify-between")}
      >
        <Link
          href="/"
          className="font-serif text-lg tracking-[-0.01em] text-on-surface"
        >
          Barely&nbsp;Fairy
        </Link>

        <nav aria-label="Main">
          <ul className="flex items-center gap-6 md:gap-8">
            {links.map(({ href, label }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      META,
                      "border-b pb-0.5 transition-colors duration-200",
                      active
                        ? "border-primary text-on-surface"
                        : "border-transparent hover:text-on-surface",
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
