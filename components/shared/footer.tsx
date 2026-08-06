import Link from "next/link";
import { FB_LINK } from "@/lib/constant";

export default function Footer() {
  return (
    <footer className="w-full border-t border-outline-variant px-6 py-12">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-sm text-on-surface-variant md:flex-row">
        <p className="font-serif text-base text-on-surface">Barely Fairy</p>
        <p className="font-mono text-[11px] tracking-[0.05em] uppercase">
          Handmade in the Philippines
        </p>
        <div className="flex items-center gap-4 font-mono text-[11px] tracking-[0.05em] uppercase">
          <Link
            href="/products"
            className="transition-colors hover:text-on-surface"
          >
            Catalog
          </Link>
          <a
            href={FB_LINK}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-on-surface"
          >
            Facebook
          </a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
