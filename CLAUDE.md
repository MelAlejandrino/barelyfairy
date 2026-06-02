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

All main pages live under the `(app)` route group (`app/(app)/`). Each route file is a thin shell that handles metadata (server component) and delegates to a feature component (usually `"use client"`):

- `app/page.tsx` → `features/home-page/page.tsx`
- `app/(app)/products/page.tsx` → `features/products-page/page.tsx`
- `app/(app)/products/[slug]/page.tsx` → `features/single-product-page/page.tsx`

The product detail route (`[slug]/page.tsx`) is the exception: it fetches data on the server for `generateStaticParams()` and `generateMetadata()`, then renders the client-side feature component by passing `slug` as a prop.

### Feature-based organization

`features/` contains page-level components grouped by domain. Each feature has:

- `page.tsx` — the main page component (client component with data fetching, layout, loading/error/empty states)
- `components/` — feature-specific sub-components (e.g., `hero.tsx`, `product-card.tsx`, `product-filters.tsx`)

### Shared components

- `components/shared/` — layout-level components: `navbar.tsx`, `footer.tsx`, `section-label.tsx`, `wind-chime.tsx`
- `components/ui/` — shadcn/ui primitives: `badge.tsx`, `button.tsx`, `card.tsx`, `input.tsx`, `slider.tsx`

### Data fetching

All data fetching uses the Sanity client (`sanity/client.ts`) called from custom hooks in `hooks/`:

- `useProducts(filters?)` — paginated product list with category, price range, and text search filters. Uses GROQ query strings built inline.
- `useProduct(slug)` — single product by slug.
- `useCategories()` — all categories ordered by title.

These are client-side hooks using `useState` + `useEffect`. There is no server-side data fetching pattern established yet (the product slug page's `generateStaticParams`/`generateMetadata` are the only server-side Sanity queries).

### Sanity CMS

- **Client config**: `sanity/client.ts` — project ID `3l6t6cdd`, dataset `production`, CDN disabled.
- **Image loading**: Custom Next.js image loader at `sanity/image-loader.ts`. All `<Image>` components use `loader="custom"` (configured globally in `next.config.ts`). Use `urlFor(source)` from `sanity/client.ts` to build Sanity image URLs (e.g., for OG images).
- **Document types**: `product` and `category` schemas are defined in Sanity Studio (not in this repo). The TypeScript interfaces for these documents are in `types/products.ts` and `types/category.ts`.

### Styling

- Tailwind CSS v4 with the `shadcn/ui` theme system (CSS variables in `app/globals.css`).
- Fonts: Playfair Display (serif, `--font-serif`) and DM Sans (sans-serif, `--font-sans`), configured in `app/layout.tsx`.
- Site uses a rose-dominant color palette (`rose-50`, `rose-100`, `rose-400`, `rose-900`, etc.).
- `lib/utils.ts` exports the standard `cn()` helper (clsx + tailwind-merge).

### Key dependencies

- **`@base-ui/react`** — used for accessible UI primitives (e.g., the slider component).
- **`class-variance-authority`** — used in shadcn/ui components for variant definitions.
- **`@portabletext/react`** — renders Sanity Portable Text (rich text) blocks.
- **`lucide-react`** — icon library (configured in `components.json`).

### Path aliases

`@/*` maps to the project root (configured in `tsconfig.json`). All imports use this alias.

## Design Context

See `PRODUCT.md` (strategy) and `DESIGN.md` (visual system) for the full spec. Quick reference:

- **Register:** Brand (storefront where design IS the product)
- **Users:** Gift shoppers browsing on mobile, often impulse/occasion-driven
- **Personality:** Warm, whimsical, personal — the site feels like Mary made it
- **Anti-references:** No corporate/SaaS coldness, no gray-on-white templates
- **Principles:** Personal not produced / Warmth without weight / Discovery over search / Handmade honesty
- **Palette:** Single rose accent (Petal Pink #fb7185), rose-tinted backgrounds, Playfair Display + DM Sans
- **Accessibility:** WCAG 2.1 AA target
