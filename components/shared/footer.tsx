import Link from "next/link";
import { FB_LINK } from "@/lib/constant";
import { cn } from "@/lib/utils";
import { CONTAINER, META } from "./section";

export default function Footer() {
  return (
    <footer className="border-t border-outline-variant py-14 md:py-20">
      <div
        className={cn(
          CONTAINER,
          "flex flex-col gap-10 md:flex-row md:items-end md:justify-between",
        )}
      >
        <div>
          <p className="font-serif text-2xl tracking-[-0.01em] text-on-surface">
            Barely Fairy
          </p>
          <p className="mt-3 max-w-[36ch] text-sm leading-[1.7] text-on-surface-variant">
            Handmade crochet by Mary. Made to order in the Philippines, one
            piece at a time.
          </p>
        </div>

        <nav aria-label="Footer" className={cn(META, "flex flex-col gap-3")}>
          <Link
            href="/products"
            className="w-fit transition-colors duration-200 hover:text-on-surface"
          >
            Catalogue
          </Link>
          <a
            href={FB_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="w-fit transition-colors duration-200 hover:text-on-surface"
          >
            Facebook
          </a>
          <span className="text-on-surface-variant">
            © {new Date().getFullYear()}
          </span>
        </nav>
      </div>
    </footer>
  );
}
