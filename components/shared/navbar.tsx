import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 h-[var(--nav-h)] w-full border-b border-outline-variant bg-surface/90 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-serif text-lg tracking-[-0.01em] text-on-surface"
        >
          Barely Fairy
        </Link>
        <nav className="flex items-center gap-6">
          <span className="hidden font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase sm:inline">
            Handmade / PH
          </span>
          <Link
            href="/products"
            className="font-mono text-[11px] tracking-[0.05em] text-on-surface uppercase transition-colors hover:text-primary-container"
          >
            Catalog
          </Link>
        </nav>
      </div>
    </header>
  );
}
