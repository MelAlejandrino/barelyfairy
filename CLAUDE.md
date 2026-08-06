# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

Barely Fairy — an e-commerce storefront for handmade crochet pieces (amigurumi, flowers, accessories). The site is a public-facing catalog with product listing, filtering, search, and detail pages, backed by Sanity CMS.

## Commands

```bash
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint (Next.js core-web-vitals + TypeScript rules)
```

No test framework is configured.

## Architecture

### Route & page pattern

All main pages live under the `(app)` route group (`app/(app)/`). Each route file is a thin shell that handles metadata (server component) and delegates to a feature component:

- `app/page.tsx` → `features/home-page/page.tsx`
- `app/(app)/products/page.tsx` → `features/products-page/page.tsx`
- `app/(app)/products/[slug]/page.tsx` → `features/single-product-page/page.tsx`

The product detail route (`[slug]/page.tsx`) is the exception: it fetches data on the server for `generateStaticParams()` and `generateMetadata()`, then renders the client-side feature component by passing `slug` as a prop.

The home page and its sections are server components; only the motion wrappers underneath them are `"use client"`.

### Feature-based organization

`features/` contains page-level components grouped by domain. Each feature has:

- `page.tsx` — the main page component (data fetching, layout, loading/error/empty states)
- `components/` — feature-specific sub-components (e.g., `hero.tsx`, `product-card.tsx`, `product-filters.tsx`)

### Shared components

- `components/shared/` — `navbar.tsx`, `footer.tsx`, `section-label.tsx`, `reveal.tsx` (motion), `back-to-top.tsx`
- `components/ui/` — shadcn/ui primitives: `badge.tsx`, `button.tsx`, `input.tsx`

### Data fetching

All data fetching uses the Sanity client (`sanity/client.ts`) called from custom hooks in `hooks/`:

- `useProducts(filters?)` — paginated product list with category, price range, and text search filters. Uses GROQ query strings built inline.
- `useProduct(slug)` — single product by slug.
- `useCategories()` — all categories ordered by title.

These are client-side hooks using `useState` + `useEffect`.

Server-side Sanity queries call `client.fetch` directly: `features/home-page/page.tsx` (categories with piece counts, revalidated hourly via `export const revalidate` in `app/page.tsx`) and the product slug page's `generateStaticParams`/`generateMetadata`.

**Category filtering is URL-driven.** `/products?category=<slug>` is the canonical filtered view — the products page reads the slug from `useSearchParams()` and writes it back with `router.replace()`, so filtered results are linkable and survive the back button. `useProducts` filters on `category->slug.current`, not the document id. The route shell wraps the page in `<Suspense>` because of `useSearchParams`. Home page category cards link straight into these filtered views.

### Sanity CMS

- **Client config**: `sanity/client.ts` — project ID `3l6t6cdd`, dataset `production`, CDN disabled.
- **Image loading**: Custom Next.js image loader at `sanity/image-loader.ts`. All `<Image>` components use `loader="custom"` (configured globally in `next.config.ts`). Use `urlFor(source)` from `sanity/client.ts` to build Sanity image URLs (e.g., for OG images).
- **Document types**: `product` and `category` schemas are defined in Sanity Studio (not in this repo). The TypeScript interfaces for these documents are in `types/products.ts` and `types/category.ts`.

### Styling

The site implements the **WINDRUNNER** design system. `WINDRUNNER.md` is the single source of truth — read it before making any visual change.

- Tailwind CSS v4. All WINDRUNNER tokens are declared in the `@theme` block of `app/globals.css` and are available as ordinary utilities: `bg-surface`, `bg-surface-container-low`, `text-on-surface`, `text-on-surface-variant`, `border-outline-variant`, `bg-primary`, `text-on-primary`, and so on. The shadcn semantic names (`--color-background`, `--color-muted`, `--color-border`, …) are aliased onto the same values so the `components/ui` primitives stay consistent.
- **No dark mode.** There is no theme switcher and no `dark:` variant — the palette is light-only by design. Don't reintroduce `dark:` classes.
- **Fonts** (`app/layout.tsx`): Instrument Serif (`--font-display` → `font-serif`) for display, Geist (`--font-geist` → `font-sans`) for UI and body, Geist Mono (`--font-geist-mono` → `font-mono`) for prices, counts, categories, tags, and all other machine data.
- **Never put a font-weight utility on `font-serif`.** Instrument Serif ships at 400 only; `font-semibold` triggers synthetic bold and kills the stroke contrast that makes it work. Hierarchy in display type comes from size, not weight. Swapping the display face is one edit in `app/layout.tsx` — Bodoni Moda and Playfair Display drop in without other changes.
- **No shadows.** Depth is structural: tonal surface steps first, 1px `border-outline-variant` borders second. The only shadow is the back-to-top FAB (§17.5).
- **Borders are rationed.** WINDRUNNER permits a rule everywhere; this site doesn't use that permission. A border marks a real object (the hero maker's plate, a data readout) — not every section, card, and input. Sections separate with whitespace or a tonal band (`bg-surface-container-low`, `bg-primary`). Product cards and category links are borderless; the image and the type do the work. Adding a rule between two sections is almost always the wrong fix.
- **Personality comes from type and voice**, not ornament: oversized display serif, first-person copy, mono catalogue numbers and metadata. No gradients, emoji chrome, or decorative blobs.
- **Radius caps at 4px** (`rounded-sm`). Pills (`rounded-full`) are avoided; buttons and inputs are rectangular.
- All spacing resolves to a multiple of 4px. Sections use `py-24 px-6 border-t border-outline-variant` with a `max-w-5xl mx-auto` inner column.
- `lib/utils.ts` exports `cn()` (clsx + tailwind-merge) and `getDisplayPrice(product)`.

### Motion

**Smooth scrolling** — Lenis, mounted once in `app/layout.tsx` via `components/shared/smooth-scroll.tsx`. It drives `window.scrollTo` on its own rAF loop and emits real scroll events, so Framer's `useScroll` reads the same eased position the user sees. Consequences to respect:

- `html { scroll-behavior: auto }` in globals — CSS smooth-scroll would fight Lenis's loop. Lenis owns anchors (`anchors: { offset: -80 }`).
- Imperative scrolling goes through `scrollToTop()` from that module, not `window.scrollTo`. The instance lives on `window.__lenis`.
- Lenis is **not started at all** under `prefers-reduced-motion` — hijacking the scroller is the specific thing that setting asks you not to do.
- `lenis/dist/lenis.css` is imported in `globals.css`; it must stay above the `@theme`/`@layer` blocks.

Animation is Framer Motion only — no GSAP/ScrollTrigger. Framer's `useScroll` runs one shared rAF loop for every scroll-linked value, so there is never more than one scroll listener. Every primitive checks `useReducedMotion()` internally and renders static; easing is always `[0.4, 0, 0.2, 1]`.

**Entrance** — `components/shared/reveal.tsx`

- `<Reveal>` — fade-and-rise for intro blocks. Optional `delay`.
- `<Stagger>` / `<StaggerItem>` — staggered lists and grids (`as="ol"` / `as="li"` for real lists).
- `<MaskLine>` — display type sliding out of an overflow mask. Fires on mount; pass `inView` for headings below the fold.

**Scroll-linked** — `components/shared/scroll.tsx`

- `<Parallax distance rotate>` — vertical travel against the scroll. Negative distance outruns the page.
- `<Drift distance>` — horizontal travel. **Must** sit inside an `overflow-hidden` parent.
- `<ParallaxImage shift>` — image drifts within its frame and settles 1.08 → 1. The inner layer is inset −12% so `shift` (capped at 9%) can never expose a gap.
- `<Wipe from>` — clip-path entrance, so not everything arrives as a fade.
- `<ExitFade>` — fades/lifts a scene as it is scrolled past.

Rules that are easy to get wrong:

- **Distances are damped to 34% under `md`** inside the primitives (`MOBILE_DAMPING`). Don't add responsive variants at the call site.
- **`aria-hidden` on a custom component is silently dropped.** TypeScript exempts hyphenated JSX attributes from excess-property checks, so it compiles and does nothing. Put `aria-hidden` on the rendered element inside, never on `<Parallax>`/`<Drift>`.
- **Decorative oversized type uses `z-0` plus `relative z-10` on the content**, not `-z-10` — a negative index escapes an ancestor that isn't a stacking context.
- `body { overflow-x: clip }` in `globals.css` is the backstop for bleeding images and drifting type. `clip`, not `hidden` — `hidden` would create a scroll container and break the sticky navbar.

The home page is seven scenes: Hero → StudioNote → FullBleed → SelectedWork → Categories → Process → CtaBanner, numbered `(01)`–`(06)` in their mono eyebrows (FullBleed is an unnumbered image band that paces the middle).

**Tonal contrast is deliberate and load-bearing.** An all-parchment page reads flat no matter how large the type is, so the scenes alternate: paper → `bg-inverse-surface` (near-black) → image → paper → paper → `bg-surface-container-low` → `bg-primary` (forest green). Decorative oversized type sits at 5–7% opacity — below that it is invisible in practice. Don't flatten these back to a single surface.

### Key dependencies

- **`@base-ui/react`** — accessible UI primitives behind the shadcn components.
- **`framer-motion`** — scroll-linked and entrance animation (see Motion above).
- **`lenis`** — inertial smooth scrolling (see Motion above).
- **`class-variance-authority`** — variant definitions in `components/ui`.
- **`@portabletext/react`** — renders Sanity Portable Text (rich text) blocks.
- **`@tailwindcss/typography`** — `prose` classes for the product description, token-overridden inline.
- **`lucide-react`** — icon library. Use `strokeWidth={1.5}`, outline style, 16–20px.

### Path aliases

`@/*` maps to the project root (configured in `tsconfig.json`). All imports use this alias.

## Design Context

- **`WINDRUNNER.md`** — the design system. Part I is the token layer (color, type, spacing, base components); Part II is the layout and interaction patterns (section anatomy, grids, motion). Section numbers referenced in code comments (§8.3, §17.5, …) point here.
- **`PRODUCT.md`** — strategy: register, users, brand personality, anti-references, principles, accessibility target.

Quick reference:

- **Register:** Brand (storefront where design IS the product)
- **Users:** Gift shoppers browsing on mobile, often impulse/occasion-driven
- **Aesthetic:** Technical minimalism / subtle brutalism on an archival-paper base
- **Anti-references:** No SaaS dashboard energy, no craft-fair clutter (gradients, emoji chrome, blobs, drop shadows)
- **Principles:** Structure over decoration / The work is the color / Discovery over search / Machine data reads as machine data
- **Palette:** Archival paper (#FCF9F4) surfaces, muted forest green accent (#2E3E32 / #455548), structural gray-green borders (#C3C8C1)
- **Accessibility:** WCAG 2.1 AA target
