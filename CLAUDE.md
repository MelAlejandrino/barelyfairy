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

`npm run lint` lints the whole working tree, including the `.claude/`, `.cursor/` and `.gemini/` skill bundles — hundreds of pre-existing warnings that are not this project's code. Lint the source instead: `npx eslint app components features hooks lib sanity types`.

No test framework is configured.

## Architecture

### Route & page pattern

All main pages live under the `(app)` route group (`app/(app)/`). Each route file is a thin shell that handles metadata (server component) and delegates to a feature component:

- `app/page.tsx` → `features/home-page/page.tsx`
- `app/(app)/products/page.tsx` → `features/products-page/page.tsx`
- `app/(app)/products/[slug]/page.tsx` → `features/single-product-page/page.tsx`

The product detail route (`[slug]/page.tsx`) is the exception: it fetches data on the server for `generateStaticParams()` and `generateMetadata()`, then renders the client-side feature component by passing `slug` as a prop.

The home page and every section under it are server components. The two client components on the site are the ones that genuinely need state: the products page (filters, search, pagination) and the product detail page (its data hook). The navbar is a client component only to read `usePathname()` for its active state.

### Feature-based organization

`features/` contains page-level components grouped by domain. Each feature has:

- `page.tsx` — the main page component (data fetching, layout, loading/error/empty states)
- `components/` — feature-specific sub-components (e.g., `hero.tsx`, `product-card.tsx`, `product-filters.tsx`)

### Shared components

- `components/shared/section.tsx` — the layout primitive and the site's shared class constants. **Read this before adding a section.**
- `components/shared/navbar.tsx`, `footer.tsx`

There is no `components/ui/` directory. The shadcn primitives (`button`, `badge`, `input`) were all unused or one-line wrappers; `@base-ui/react` and `class-variance-authority` went with them. A button is `BUTTON` from `section.tsx`; an input is an `<input>`.

### Data fetching

All data fetching uses the Sanity client (`sanity/client.ts`) called from custom hooks in `hooks/`:

- `useProducts(filters?)` — paginated product list with category, price range, and text search filters. The *shape* of a filter is interpolated into the GROQ string; every filter **value** goes through a GROQ param. Never interpolate a user-supplied value — a quote in the search box would rewrite the query.
- `useProduct(slug)` — single product by slug, plus up to six `related` siblings from the same category in the same round trip. Inside that projection `^` is the product document, so `^.category._ref` is the raw reference, not the `category->` expansion above it.
- `useCategories()` — all categories ordered by title.

These are client-side hooks using `useState` + `useEffect`.

Server-side Sanity queries call `client.fetch` directly: `features/home-page/page.tsx` (categories with piece counts, revalidated hourly via `export const revalidate` in `app/page.tsx`) and the product slug page's `generateStaticParams`/`generateMetadata`.

**Category filtering is URL-driven.** `/products?category=<slug>` is the canonical filtered view — the products page reads the slug from `useSearchParams()` and writes it back with `router.replace()`, so filtered results are linkable and survive the back button. `useProducts` filters on `category->slug.current`, not the document id. The route shell wraps the page in `<Suspense>` because of `useSearchParams`. Home page category rows link straight into these filtered views.

### Sanity CMS

- **Client config**: `sanity/client.ts` — project ID `3l6t6cdd`, dataset `production`, CDN disabled.
- **Image loading**: Custom Next.js image loader at `sanity/image-loader.ts`. All `<Image>` components use `loader="custom"` (configured globally in `next.config.ts`). Use `urlFor(source)` from `sanity/client.ts` to build Sanity image URLs (e.g., for OG images).
- **Document types**: `product` and `category` schemas are defined in Sanity Studio (not in this repo). The TypeScript interfaces for these documents are in `types/products.ts` and `types/category.ts`.

## Design

The site's philosophy is **less movement, more intention**. It has to look excellent standing completely still: hierarchy comes from type, measure and whitespace, and nothing on the page moves unless the user is interacting with it. `WINDRUNNER.md` is the token layer and its "Amendments for Barely Fairy" block lists what this site deliberately does not implement.

### Layout: one primitive, one measure

`components/shared/section.tsx` is the whole layout system. Use it rather than re-deriving container classes:

- `CONTAINER` — `mx-auto w-full max-w-6xl px-6 md:px-10`. Nothing sits outside this measure.
- `SECTION_Y` — `py-20 md:py-28 lg:py-32`. The site's vertical rhythm.
- `<Section>` — the two composed. Pass `className` for a tonal band.
- `<SectionHead eyebrow title lede action>` — eyebrow → heading → optional lede, over the section's one hairline.
- `META`, `QUIET_LINK`, `BUTTON` — mono metadata, a text link, the one filled control.

Rules that matter:

- **Sections separate with whitespace, not with rules.** A section-level `border-t` fences content off and makes the page read as a stack of panels. The one hairline per section is inside `SectionHead`, separating a heading from the content it introduces. A rule between two *sections* is almost always the wrong fix.
- **A tonal band is the alternative to a rule**, and there are exactly two per page at most: `bg-surface-container-low` for Process and the catalogue's closing offer, `bg-primary` for the home page's contact close. Don't add a third — the paper is meant to dominate.
- **Cards are rationed harder than borders.** Products, categories and process steps are not cards: they are an image, a hairline, and type. Nothing on the site has a border box drawn around it except the variant readout on the product page.
- **Measures are set in characters, not columns.** Body copy is `max-w-[46ch]`–`max-w-[54ch]` and display copy `max-w-[24ch]`–`max-w-[34ch]`, so line length stays readable independently of the grid.

### Styling

Tailwind CSS v4. All tokens are declared in the `@theme` block of `app/globals.css` and are available as ordinary utilities: `bg-surface`, `text-on-surface`, `text-on-surface-variant`, `border-outline-variant`, `bg-primary`, `text-on-primary`. The shadcn semantic aliases (`--color-background`, `--color-muted`, `--color-border`, …) point at the same values.

- **The palette is five things**: one paper background (`surface`, plus three container steps for bands), one text colour (`on-surface`), one secondary text colour (`on-surface-variant`), one border (`outline-variant`), one accent (`primary`). The secondary/tertiary/fixed ramps in `WINDRUNNER.md` are not used. Don't reach for a new colour — reach for a tonal step.
- **No dark mode.** There is no theme switcher and no `dark:` variant — the palette is light-only by design.
- **No shadows at all.** Depth is a tonal step first, a 1px `border-outline-variant` hairline second. There is no exception any more (the back-to-top FAB, WINDRUNNER §17.5, is gone).
- **Fonts** (`app/layout.tsx`): Instrument Serif (`--font-display` → `font-serif`) for display, Geist (`--font-geist` → `font-sans`) for UI and body, Geist Mono (`--font-geist-mono` → `font-mono`) for prices, counts, categories, tags, and all other machine data.
- **Never put a font-weight utility on `font-serif`.** Instrument Serif ships at 400 only; `font-semibold` triggers synthetic bold and kills the stroke contrast. Hierarchy in display type comes from size. Swapping the display face is one edit in `app/layout.tsx` — Bodoni Moda and Playfair Display drop in without other changes.
- **Display type is large but bounded.** The clamps top out at `4.75rem` (hero), `4rem` (page h1 / contact close) and `3rem` (section h2). The old design ran to `10rem` and 26vw decorative type; oversized type at that scale is the "look at me" register this design rejects. Body copy is `leading-[1.7]`, display `leading-[1.02]`–`leading-[1.15]`.
- **Radius caps at 4px** (`rounded-sm`), and most things are square. Images and bands have no radius at all; only the filled button does.
- All spacing resolves to a multiple of 4px.
- `lib/utils.ts` exports `cn()` (clsx + tailwind-merge) and `getDisplayPrice(product)`. `getDisplayPrice` takes the price fields structurally, so trimmed query shapes can pass without a cast.
- `lib/constant.ts` holds `SITE_URL` (the canonical origin for `metadataBase`, `robots.ts` and `sitemap.ts` — do not re-hardcode the host; those three had drifted onto two different domains once), `FB_LINK`, and `madeWith`, the hero/contact colophon pairs.

### Motion

**There is no animation library.** No Framer Motion, no GSAP, no Lenis, no scroll-linked values, no pinned stages, no curtains, no parallax, no marquees, no cursor-tracked previews. All of it was deleted, along with `components/shared/scroll.tsx` (602 lines), `gsap.tsx` and `smooth-scroll.tsx`. Do not reintroduce a scroll library to solve a layout problem.

What remains, and the complete list of it:

- **State transitions**, 200ms, on hover/focus/active only: `transition-colors duration-200`. Links state themselves with colour or a border, buttons with a background.
- **Image scale on hover**, `group-hover:scale-[1.02]` at `duration-300 ease-out`, inside an `overflow-hidden` frame. 2%. Not 5%.
- **Arrow nudge**, `group-hover:translate-x-1`. The arrows are text glyphs (`→`), not an icon library — `lucide-react` is gone too.

**There are no entrance animations, and no `@keyframes` in the stylesheet.** Nothing fades or rises in — not on load, not on scroll, not in the hero. The page is simply there. If a section reads as dead, the fix is its composition, not a reveal.

**Reduced motion is handled once, globally.** `app/globals.css` collapses every transition to `0.01ms` under `prefers-reduced-motion: reduce` and turns off `scroll-behavior: smooth`. There is no per-component `useReducedMotion()` guard and no reduced-motion branch of any layout — nothing on the site communicates through movement, so there is nothing to substitute.

**Layouts branch on CSS, never on a media-query hook.** The old `useDesktop()` hook meant the product page could not decide its layout until React had mounted. `ProductImages` is now one element tree that is a scroll-snap rail below `md` and a stacked column above it; the product detail grid is one grid with `lg:` column spans and a `lg:sticky` details column. If you find yourself needing a viewport hook, the layout is wrong.

### Page composition

Each page is plain document flow, top to bottom.

**Home** (`features/home-page/page.tsx`) — cover → studio → work → families → process → contact, numbered `(01)`–`(05)` in their mono eyebrows.

- The **hero** is an editorial cover: a 7/5 grid of type and one photograph of the most recent piece, over a four-pair colophon. It does not animate in.
- **Selected pieces** is a two-column grid at one aspect ratio — the pieces are big enough to be the point of the page. It replaced a pinned side-scrolling shelf.
- **Categories** is an index: number, name, piece count, arrow. No thumbnails, no preview.
- **Process** sits on the page's one tonal band; **contact** is the single `bg-primary` close.

**Catalogue** (`features/products-page/page.tsx`) — masthead → sticky controls → count → grid → pager → closing offer. Three columns from `lg`, two on phones, one card vocabulary, no featured variant and no staggered column tops. The controls bar (`sticky top-[var(--nav-h)]`) is the only sticky element besides the navbar, because it is the one control you return to while scanning. The page ends on an offer rather than on a disabled Next button.

**Product** (`features/single-product-page/page.tsx`) — masthead (name, price, spec strip) → images beside a sticky details column → the rest of the family. **The price is stated once**, under the title, at every width. That is what removed the old mobile/desktop split: there is no longer any reason to reorder the page below `md`.

### Accessibility

WCAG 2.1 AA is the target, and these are load-bearing:

- A skip link is the first focusable element in `app/layout.tsx`; `#main` is the content wrapper.
- One global focus ring: `:focus-visible { outline-2 outline-offset-2 outline-primary }` in `globals.css`. Don't remove an element's outline without replacing it.
- The catalogue's count line is `aria-live="polite"`, so a filter change is announced rather than silent. Filter buttons carry `aria-pressed`; the navbar's current page carries `aria-current="page"`.
- Decorative glyphs (`→`, `←`, row numbers) are `aria-hidden`. Loading placeholders are `aria-hidden` / `aria-busy`.
- Nothing animates opacity from 0, so nothing invisible is ever in the tab order — the old `SceneLayer`/`visibility` coupling is no longer needed.

### Key dependencies

- **`@portabletext/react`** — renders Sanity Portable Text (rich text) blocks.
- **`@tailwindcss/typography`** — `prose` classes for the product description, token-overridden inline.
- **`clsx` / `tailwind-merge`** — behind `cn()`.
- **`shadcn`** — only for the `shadcn/tailwind.css` base import in `globals.css`.

That is the whole runtime dependency list besides Next, React and Sanity. Adding an animation, icon or UI-primitive library back is a design decision, not a convenience — raise it first.

### Path aliases

`@/*` maps to the project root (configured in `tsconfig.json`). All imports use this alias.

## Design Context

- **`WINDRUNNER.md`** — the token layer, plus the "Amendments for Barely Fairy" block listing the Part II patterns this site supersedes (§17.5 FAB, §18 motion system, §17.1/§19 cards and card borders).
- **`PRODUCT.md`** — strategy: register, users, brand personality, anti-references, principles, accessibility target.

Quick reference:

- **Register:** Brand (storefront where design IS the product)
- **Users:** Gift shoppers browsing on mobile, often impulse/occasion-driven
- **Aesthetic:** Quiet editorial minimalism on an archival-paper base
- **Anti-references:** No SaaS dashboard energy, no craft-fair clutter, no motion showreel — no gradients, glass, glow, shadows, marquees or scroll-jacking
- **Principles:** Structure over decoration / The work is the color / Discovery over search / Machine data reads as machine data
- **Palette:** Archival paper (#FCF9F4) surfaces, muted forest green accent (#2E3E32 / #455548), structural gray-green borders (#CFD3CC)
- **Accessibility:** WCAG 2.1 AA target

### Before adding a visual effect

Ask whether it improves hierarchy, usability or communication. If it doesn't, it doesn't go in. The site is meant to be impressive when completely still.
