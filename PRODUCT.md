# Product

## Register

brand

## Users

Gift shoppers browsing for thoughtful, handmade presents — often on mobile, often impulse or occasion-driven. They may not know exactly what they're looking for; they're here to discover something that feels personal and made with care. The site needs to surface pieces, convey the maker's hand, and make the path from browsing to ordering feel natural.

## Product Purpose

Barely Fairy is the storefront for Mary's handmade crochet pieces — amigurumi, flowers, and accessories crafted in the Philippines. It exists to help gift shoppers find and fall in love with pieces that feel personal, and to make the journey from discovery to Facebook order feel warm and effortless.

Success means: a visitor lands, feels the personality immediately, browses with delight, and reaches out to order. The site is the first impression; Mary's craft and customer care do the rest.

## Brand Personality

**Considered, precise, quietly warm.** The site is built on the WINDRUNNER system (see `WINDRUNNER.md`) — technical minimalism on an archival-paper base. The warmth comes from the paper tones, the editorial serif, and the copy, not from decoration. It should read like a maker's catalogue: everything measured, nothing shouting, the work itself carrying the personality.

The maker's hand shows in the writing and the photography. The chrome around it stays out of the way.

## Anti-references

- **No SaaS dashboard energy.** The structural borders and mono metadata serve the catalogue, not a control panel. No stat tiles, no chart chrome, no cold gray surfaces — the base is warm parchment (#FCF9F4), never neutral gray.
- **No craft-fair clutter.** No gradients, blob decorations, emoji chrome, pill-shaped everything, or drop shadows. Charm is earned through typography and restraint, not ornament.
- **No luxury fashion distance.** Precise does not mean cold. Copy stays plain-spoken and first-person; the site invites you in rather than keeping you at arm's length.

## Design Principles

1. **Structure over decoration.** Regions are defined by 1px borders and tonal surface steps. If a detail isn't load-bearing, it isn't there.

2. **The work is the color.** The palette is deliberately quiet so product photography carries the visual weight. Forest green appears only on the primary action and active selection.

3. **Discovery over search.** Gift shoppers browse; they don't hunt with a precise query. Filters and the catalogue grid support browsing — they don't replace it.

4. **Machine data reads as machine data.** Prices, counts, categories, tags, and pagination are set in Geist Mono so they stay aligned and legible at a glance. Prose is Geist; headline moments are Instrument Serif.

## Accessibility & Inclusion

- Target: WCAG 2.1 AA compliance
- Body text contrast ≥4.5:1 against backgrounds; large text ≥3:1
- All interactive elements must be keyboard accessible with visible focus rings
- Motion: every animated element checks `useReducedMotion()` and renders immediately when reduced motion is preferred
- Color is never the sole differentiator for meaning (state, category, price) — selected filters also carry `aria-pressed`
- Images carry descriptive `alt` text; decorative elements use empty `alt`
