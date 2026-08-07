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

- `components/shared/` — `navbar.tsx`, `footer.tsx`, `section-label.tsx`, `back-to-top.tsx`, plus the motion modules (`scroll.tsx`, `gsap.tsx`, `smooth-scroll.tsx`)
- `components/ui/` — shadcn/ui primitives: `badge.tsx`, `button.tsx`, `input.tsx`

### Data fetching

All data fetching uses the Sanity client (`sanity/client.ts`) called from custom hooks in `hooks/`:

- `useProducts(filters?)` — paginated product list with category, price range, and text search filters. The *shape* of a filter is interpolated into the GROQ string; every filter **value** goes through a GROQ param. Never interpolate a user-supplied value — a quote in the search box would rewrite the query.
- `useProduct(slug)` — single product by slug, plus up to six `related` siblings from the same category in the same round trip. Inside that projection `^` is the product document, so `^.category._ref` is the raw reference, not the `category->` expansion above it.
- `useCategories()` — all categories ordered by title.

These are client-side hooks using `useState` + `useEffect`.

Server-side Sanity queries call `client.fetch` directly: `features/home-page/page.tsx` (categories with piece counts, revalidated hourly via `export const revalidate` in `app/page.tsx`) and the product slug page's `generateStaticParams`/`generateMetadata`.

**The products page is three stacked scenes**, the same composition as the home page: pinned masthead → `Curtain` → pinned index → `Curtain` → `CatalogueOutro`. Notes that are easy to undo by accident:

- **The index's filters live inside its pinned stage, not in a `sticky` bar.** Two elements pinned at `top-[var(--nav-h)]` occupy the same space, and the bar's `z-30` painted over the stage's top edge. Inside the stage they stay visible for the whole list anyway, which is all sticky was for. The `prefers-reduced-motion` branch has no pin, so the bar goes back to being sticky there.
- **`PinnedRows` measures its own travel** (`scrollHeight - clientHeight`) and maps scene progress onto it, so the last row lands exactly as the scene ends at any breakpoint. `Scene`'s `length` only sets the pace — `features/products-page/page.tsx` derives it from the row count.
- **No `ScrubIn` or `offset()` stagger on the pinned grid.** `ScrubIn` is element-crossing and freezes inside a pinned stage; staggered column tops break the row alignment the advance depends on. Both are still used in the reduced-motion branch.
- **The masthead's layers hold rather than fade.** They carried `opacity={[1, 0]}` and were therefore gone ~56svh in, so scrolling back up showed a blank stage until the very top of the page. The `Curtain` cover is the exit; the layers only drift.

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
- `lib/utils.ts` exports `cn()` (clsx + tailwind-merge) and `getDisplayPrice(product)`. `getDisplayPrice` takes the price fields structurally, so trimmed query shapes can pass without a cast.
- `lib/constant.ts` holds `SITE_URL` — the canonical origin for `metadataBase`, `robots.ts` and `sitemap.ts`. Do not re-hardcode the host; those three had already drifted onto two different domains once.

### Motion

**Smooth scrolling** — Lenis, mounted once in `app/layout.tsx` via `components/shared/smooth-scroll.tsx`. It drives `window.scrollTo` on its own rAF loop and emits real scroll events, so Framer's `useScroll` reads the same eased position the user sees. Consequences to respect:

- `html { scroll-behavior: auto }` in globals — CSS smooth-scroll would fight Lenis's loop. Lenis owns anchors (`anchors: { offset: -80 }`).
- Imperative scrolling goes through `scrollToTop()` from that module, not `window.scrollTo`. The instance lives on `window.__lenis`.
- Lenis is **not started at all** under `prefers-reduced-motion` — hijacking the scroller is the specific thing that setting asks you not to do.
- `lenis/dist/lenis.css` is imported in `globals.css`; it must stay above the `@theme`/`@layer` blocks.

**Framer Motion is the default and owns everything scroll-linked** — `components/shared/scroll.tsx`. Its `useScroll` runs one shared rAF loop for every scroll-linked value, so there is never more than one scroll listener. Every primitive checks `useReducedMotion()` internally and renders static; easing is always `[0.4, 0, 0.2, 1]`.

Everything here is *scrubbed*: scroll position determines visual state, so scrolling up reverses the composition exactly. Nothing in `scroll.tsx` plays once.

**Element-crossing primitives (`ScrubIn`, `ScrubLine`, `Parallax`, `Drift`) do not work inside a pinned `Scene`.** Their progress advances only while the element crosses the viewport, and that stops the instant the stage pins — a reveal caught mid-way stays there for good. `SelectedWork`'s heading used `ScrubLine` inside its stage and sat permanently part-revealed, which is what read as an empty band. Inside a `Scene`, use `SceneLayer`.

**A masked line's `y` has to clear its own mask.** The `overflow-hidden` + `pb-[0.14em]` pattern hides a line only while it is translated past the *whole* box — line box plus that descender padding. `clamp(3rem,12vw,10rem)` at `leading-[0.88]` is ~163px at its cap, so `y={[130, 0]}` left the tops of the glyphs showing inside the mask and the type read as sneaking up rather than arriving. Masked lines carry no `opacity` pair, so the mask is the only thing hiding them; size the offset against the largest clamp value, not the smallest.

- `<Scene length>` — pins a stage inside a taller track and publishes 0→1 progress to descendants.
- `<SceneLayer range y x scale rotate opacity>` — maps a slice of that progress onto transforms. Outside a `Scene`, and under reduced motion, it renders as a plain static element with no transforms — fully visible, so it is always safe to use.
- `<Parallax distance rotate>` — vertical travel against the scroll. Negative distance outruns the page.
- `<Drift distance>` — horizontal travel. **Must** sit inside an `overflow-hidden` parent.
- `<ScrubIn index y>` — scrubbed fade-and-rise; `index` staggers siblings.
- `<ScrubLine index>` — display type sliding out of an overflow mask, scrubbed.
- `<ParallaxImage shift zoom scrim>` — image drifts within its frame and settles. The inner layer is inset −12% so `shift` (capped at 9%) can never expose a gap.

**GSAP is a deliberate exception, not the second animation system** — `components/shared/gsap.tsx`. It exists for the one effect Framer genuinely cannot do. Do not port anything else onto it; two ways to do the same thing is the failure mode this file is scoped to avoid.

- `<SplitLine delay inView>` — per-character reveal via SplitText. Needs the DOM split into glyph spans. Waits on `document.fonts.ready`, because splitting against the fallback face measures the wrong glyph boxes. **Plays once** — the only unscrubbed motion on the site, used on the hero headline and nowhere else.

**Never pin with ScrollTrigger. Pin with `Scene`.** `SelectedWork` used to be a GSAP `<HorizontalTrack>` (`pin: true` plus a scrubbed timeline) and it lagged badly: ScrollTrigger's pin injects a spacer and rewrites layout around it, and its scrub easing stacked on top of Lenis's. The sideways travel was never the cost. It is now a `Scene` (CSS sticky) with one Framer `x` transform — the same mechanism as every other scene on the home page. If a section needs to be held in place while something scrubs, that is what `Scene` is for.

**A hero arrives on load, and departs on scroll.** Nothing sits above a page's first section to scroll it into view, so a scrubbed *arrival* there means landing on an empty screen — the products masthead did exactly that until it was fixed. The arrival is CSS: `animate-rise` in `globals.css`, staggered per element with `[animation-delay:*]`. The departure is a scrubbed `SceneLayer` (`opacity={[1, 0]}`). Both heroes work this way — `features/home-page/components/hero.tsx` and the masthead in `features/products-page/page.tsx`. Everything below the fold arrives scrubbed. Never put `animate-rise` on a `<SceneLayer>` itself: the layer drives `opacity` from an inline MotionValue, a CSS animation outranks inline styles, and the `both` fill keeps outranking it after it ends — the layer would never fade out again. Put it on the content inside.

Rules that are easy to get wrong:

- **Distances are damped to 55% under `md`** inside the Framer primitives (`MOBILE_SCALE`). Don't add responsive variants at the call site. Scale/rotate/opacity are viewport-independent and are not damped.
- **`opacity: 0` does not remove an element from the tab order.** `SceneLayer` and `ScrubIn` therefore drive `visibility` off the same value — a scene that has not assembled yet must not put invisible links in the tab order (WCAG 2.4.11). If you add a new primitive that animates opacity from 0, do the same.
- **`aria-hidden` on a custom component is silently dropped.** TypeScript exempts hyphenated JSX attributes from excess-property checks, so it compiles and does nothing. Put `aria-hidden` on the rendered element inside, never on `<Parallax>`/`<Drift>`.
- **Decorative oversized type uses `z-0` plus `relative z-10` on the content**, not `-z-10` — a negative index escapes an ancestor that isn't a stacking context.
- **`.split-line-mask` in `globals.css` carries `padding-bottom: 0.14em`.** SplitText's line mask clips at the padding edge; without it the display serif's descenders are sheared off. The class name is derived from `linesClass`, so the two must stay in step.
- `body { overflow-x: clip }` in `globals.css` is the backstop for bleeding images and drifting type. `clip`, not `hidden` — `hidden` would create a scroll container and break the sticky navbar.

The home page is seven scenes: Hero → StudioNote → FullBleed → SelectedWork → Categories → Process → CtaBanner, numbered `(01)`–`(06)` in their mono eyebrows (FullBleed is an unnumbered image band that paces the middle).

**The scenes overlap by exactly one stage height** — `[&>section:not(:first-child)]:-mt-[calc(100svh-var(--nav-h))]` on `<main>` in `features/home-page/page.tsx`. Each section rises over the one before it and takes the top the moment that scene completes, so an emptied-out stage never scrolls past. Two invariants follow, and breaking either is a visible bug:

- **Every curtained-over scene needs `length >= 2`.** A `Scene` of length L pins for (L-1) screens; the overlap puts the next section's top exactly (L-1) screens below the fold, so it travels fold-to-top across precisely that scroll. Below 2 it starts *above* the fold and covers the stage from the first frame. `SelectedWork` and the products index both compute their length, so both floor at 2.
- **Every home stage needs an opaque background.** It paints over a live section; at equal z-index later siblings win, which is what makes the overlap work at all.
- **Each overlap is wrapped in `<Curtain>`** (`scroll.tsx`). Left in flow, an overlapping section rises *linearly across the whole scene above it* — half the screen covered at halfway through — which wipes over content that is still arriving. `Curtain` holds it at the fold until the scene above is done, then moves a full stage height across the remaining `1 - CURTAIN_HOLD` of a viewport height. That compression is why the release is eased and not linear: a linear ramp steps from a standstill to several times scroll speed in one frame, which reads as the section being thrown at you.

  **`Scene` reserves the handover tail itself** — it publishes progress that reaches 1 where the wipe begins (`contentEnd`), so every `SceneLayer` range is written against the composition and finishes before it is covered, with no layer knowing the handover exists. Pass `handover={false}` only for a scene with nothing stacked after it (`CatalogueOutro`, where the footer follows in normal flow), or it reserves a tail it never uses — that reservation was what made the home CTA feel like the end of the page.

  **Two numbers, and they move together.** `CURTAIN_HOLD` (0.2) sets the wipe speed at `1 / (1 - hold)` = 1.25x scroll; `length` (2.5) splits the track between composition and handover. Raising the hold makes the wipe faster *and* frees track for the composition; the fix for "too aggressive" is a lower hold plus more length, never the hold alone. `SelectedWork` computes its length, so it adds `(1 - CURTAIN_HOLD)` of a viewport to its measured travel and floors at 2.5.

  **A section has to be composed *before* it wipes in.** Its own scene progress does not start until it has landed at the top, so anything revealed on that progress is invisible for the entire wipe — what crosses the screen is a blank stage, and it reads as a big empty gap between the two sections. The wipe *is* the entrance. `SelectedWork`'s heading is deliberately static for this reason. The same applies to any layer whose range starts at 0 with `opacity={[0, 1]}`.

  **Never transform the element a `useScroll` target is measured on.** Framer reads it with `getBoundingClientRect`, which includes the transform, so progress feeds back into itself — it shows up as a flickering, juddering seam. `Curtain` keeps the ref on a static outer element and the `y` on a child. SelectedWork is the side-scroll shelf — a `Scene` whose stage scrubs a row sideways at every width, so scrolling down walks through the pieces and the page continues once the last one lands. Its track length is measured, not fixed: 1px of scroll = 1px of travel, capped at 6 screens. Under `prefers-reduced-motion` it degrades to a native swipe carousel. The rest are vertical `Scene`s.

**Tonal contrast is deliberate and load-bearing.** An all-parchment page reads flat no matter how large the type is, so the scenes alternate: paper → `bg-inverse-surface` (near-black) → image → paper → paper → `bg-surface-container-low` → `bg-primary` (forest green). Decorative oversized type sits at 5–7% opacity — below that it is invisible in practice. Don't flatten these back to a single surface.

### Key dependencies

- **`@base-ui/react`** — accessible UI primitives behind the shadcn components.
- **`framer-motion`** — scroll-linked and entrance animation (see Motion above).
- **`gsap`** — SplitText and ScrollTrigger only, behind `components/shared/gsap.tsx` (see Motion above). SplitText is free as of GSAP 3.13; no Club licence is needed.
- **`lenis`** — inertial smooth scrolling (see Motion above). `gsap.tsx` binds `ScrollTrigger.update` to Lenis's scroll event so the two rAF loops cannot read the position a frame apart.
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
