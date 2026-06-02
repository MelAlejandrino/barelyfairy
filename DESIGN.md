---
name: Barely Fairy
description: Handmade crochet storefront — warm, whimsical, personal
colors:
  petal-pink: "#fb7185"
  bloom-pink: "#f43f5e"
  berry-ink: "#881337"
  blush-wash: "#fff1f0"
  rose-glow: "#ffe4e1"
  dusty-rose: "#fda4af"
  rosewood: "#be123c"
  lilac-mist: "#f3e8ff"
  seafoam: "#d1fae5"
  paper-white: "#ffffff"
  soft-charcoal: "#252525"
  warm-linen: "#f7f7f7"
  stone: "#8e8e8e"
  pearl: "#ebebeb"
typography:
  display:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(2rem, 5vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1.25
  heading:
    fontFamily: "Playfair Display, Georgia, serif"
    fontSize: "clamp(1.25rem, 3vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.25
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "0.1em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  "2xl": "28px"
components:
  button-primary:
    backgroundColor: "{colors.petal-pink}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.full}"
    padding: "10px 24px"
  button-primary-hover:
    backgroundColor: "{colors.bloom-pink}"
  chip-default:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.petal-pink}"
    rounded: "{rounded.full}"
  chip-selected:
    backgroundColor: "{colors.petal-pink}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.full}"
  card:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.lg}"
  input:
    rounded: "{rounded.full}"
---

# Design System: Barely Fairy

## 1. Overview

**Creative North Star: "The Garden Atelier"**

A small studio overflowing with blooms — crochet flowers in vases, natural light through gauze curtains, pieces drying on a wooden table. The interface should feel like stepping into Mary's workspace: personal, abundant, and gently ordered. Every surface carries a hint of the maker's hand.

The system is **soft and inviting**: generous rounding (16px cards, fully round buttons), a single rose accent that runs through the whole palette, and typography that pairs a literary serif (Playfair Display) with a warm sans-serif (DM Sans). Depth is conveyed through subtle paper-layer shadows and backdrop blur on the sticky header — never heavy, never flat.

This system explicitly rejects corporate coldness and SaaS minimalism. No gray-on-white templates, no dashboard energy, no stock card grids that could belong to any project management tool. The Garden Atelier is specific: it belongs to Barely Fairy and nowhere else.

**Key Characteristics:**
- A single rose accent carries the brand identity across every surface
- Generous border radii soften every container (16px cards, fully round pills and buttons)
- Depth through paper-layer shadows (`shadow-sm`) and backdrop blur, never heavy drop shadows
- Emoji are part of the vocabulary, not decoration — they punctuate copy and carry emotional tone
- Typography runs in a close pairing: Playfair Display for headings and brand voice, DM Sans for body and interaction

## 2. Colors

The palette is a **committed** rose strategy: one saturated hue carries 30–60% of the surface. Rose tints define the background atmosphere, rose accents drive interaction, and rose-dark tones carry text. Secondary hues (lilac, seafoam) appear only in gradient backgrounds and category markers — never competing with the primary.

### Primary

- **Petal Pink** (#fb7185 / oklch(71% 0.121 13)): The brand accent. Buttons, links, selected filter chips, price text, and any interactive element that should draw the eye. Used at full saturation on white; tints to rose-50 backgrounds for soft emphasis.
- **Bloom Pink** (#f43f5e / oklch(64.5% 0.142 16)): Hover and active states for Petal Pink elements. Warmer and slightly deeper; signals pressed/active without introducing a new hue.
- **Berry Ink** (#881337 / oklch(41% 0.078 13)): Darkest rose. Headings, brand name, and any text that needs to anchor the page hierarchy. The deep, muted red-dark reads as warm without being harsh.
- **Rosewood** (#be123c / oklch(51% 0.113 17)): Body text when tinted. Used in `prose-rose` rich text blocks and descriptive paragraphs. Warmer than neutral charcoal; sits comfortably on rose-tinted backgrounds.

### Neutral

- **Paper White** (#ffffff / oklch(100% 0 0)): Card backgrounds, input fields, content containers. Pure white provides clean contrast against rose-tinted page backgrounds.
- **Blush Wash** (#fff1f0 / oklch(97% 0.015 12.5)): Page background tint and subtle card fills. The lightest rose wash — barely perceptible but unmistakably warm. Also used for skeleton loading states.
- **Rose Glow** (#ffe4e1 / oklch(94% 0.03 12.5)): Borders, dividers, and skeleton backgrounds. Visible as a tinted line or fill without competing with content.
- **Dusty Rose** (#fda4af / oklch(81% 0.09 11.5)): Muted labels, section eyebrows, placeholder text. The quietest voice in the palette — present but never demanding attention.
- **Warm Linen** (#f7f7f7 / oklch(97% 0 0)): Muted surface fills (shadcn `--muted`). Chroma-neutral so it doesn't compete with the rose tint on the page background.
- **Stone** (#8e8e8e / oklch(56% 0 0)): Muted foreground text (shadcn `--muted-foreground`). Secondary metadata, timestamps, legal text.
- **Soft Charcoal** (#252525 / oklch(14.5% 0 0)): Default foreground text (shadcn `--foreground`). Used when text should read as neutral rather than rose-tinted.
- **Pearl** (#ebebeb / oklch(92% 0 0)): Default border color (shadcn `--border`). Neutral, light, recedes into the background.

### Accent (gradient backgrounds only)

- **Lilac Mist** (#f3e8ff / oklch(94.6% 0.033 307)): Gradient partner for hero and CTA banners. Appears only in `from-purple-100 via-rose-50 to-rose-100` compositions.
- **Seafoam** (#d1fae5 / oklch(94% 0.04 163)): Category marker for accessories. Used sparingly in gradient backgrounds; never a standalone surface.

### Named Rules

**The One Voice Rule.** Petal Pink is the sole interactive accent. No second accent color competes for attention. Lilac and seafoam are gradient companions only — they never appear as standalone buttons, links, or selected states.

**The Rose-Tinted Rule.** Every surface on the page carries at least a whisper of rose. The page background is `bg-rose-50/30`; cards are white on top. A purely neutral surface (gray or beige with no rose chroma) reads as off-brand immediately.

## 3. Typography

**Display Font:** Playfair Display (with Georgia, serif fallback)
**Body Font:** DM Sans (with system-ui, sans-serif fallback)

**Character:** A literary serif for voice and hierarchy paired with a warm, open sans-serif for reading comfort. Playfair carries the brand's personality — its italic is used for the logo, its roman for headings. DM Sans is neutral enough to disappear but warm enough to feel human. The pairing works because the fonts sit at opposite ends of the contrast axis (serif / sans-serif) rather than competing in the same lane.

### Hierarchy

- **Display** (400, `clamp(2rem, 5vw, 2.25rem)`, 1.25): Hero headlines and page titles. Playfair Display roman. Used exactly once per page as the primary heading. Never bold — the weight is carried by size and the typeface's own presence.
- **Heading** (400, `clamp(1.25rem, 3vw, 1.5rem)`, 1.25): Section headings, card group titles, CTA banners. Playfair Display. The same face as Display at a smaller size; the consistency reinforces the brand without introducing a new weight.
- **Body** (400, 0.875rem, 1.625): Primary reading text. DM Sans. Comfortable line height for multi-line descriptions and rich text blocks. Cap line length at 65–75ch.
- **Label** (500, 0.6875rem, 1, 0.1em letter-spacing): Section eyebrows, category markers, filter labels. DM Sans medium, uppercase, widely tracked. Used sparingly — reserved for metadata and filter controls, not above every heading.

### Named Rules

**The Two-Weights-Only Rule.** Only two font weights are used across the entire site: 400 (regular) for body, headings, and brand name; 500 (medium) for labels, buttons, and interactive text. Bold (700) is never used. Hierarchy comes from scale and color, not weight.

**The Scale Gap Rule.** Adjacent text sizes differ by at least 1.25×. No `text-base` (1rem) next to `text-lg` (1.125rem); the jump must read as intentional. Current scale: 11px label → 12px small body → 14px body/card title → 20px section heading → 24px page heading → 36px hero.

## 4. Elevation

The system uses **soft paper-layer depth**: gentle shadows and backdrop blur convey layering without weight. Surfaces sit on a light rose-tinted background like pieces on a craft table — distinct but not floating. Shadows are ambient (diffuse, no sharp directional source) rather than structural.

All elevation is subtle at rest (cards at `shadow-sm`, header at backdrop blur). Nothing lifts dramatically on its own. The sticky navbar's `backdrop-blur-md` over `bg-rose-50/70` is the most prominent depth effect on the page.

### Shadow Vocabulary

- **Card shadow** (`box-shadow: 0 1px 2px 0 rgb(0 0 0 / 0.05)`): Applied to product cards, hero container, and badge outlines. The lightest possible lift — just enough to separate from the tinted background.
- **Header blur** (`backdrop-filter: blur(12px)`): Applied to the sticky navbar. Creates depth through translucency rather than shadow; the rose-tinted background shows through, keeping the header rooted in the page rather than floating above it.

### Named Rules

**The Flat-At-Rest Rule.** Interactive cards lift only on interaction (`active:scale-95` on press, `group-hover:scale-105` on image hover). No persistent hover shadows; depth is a response, not a default state.

**The No-Heavy-Shadow Rule.** Shadows heavier than `shadow-sm` are prohibited. If a surface needs more separation, use a border (`border-rose-100`) or a tinted background instead. Heavy drop shadows read as SaaS dashboard, not Garden Atelier.

## 5. Components

### Buttons

- **Shape:** Fully rounded (`rounded-full`, 9999px). The pill shape is softer and more personal than a rounded rectangle.
- **Primary:** Petal Pink background, white text, 10px vertical × 24px horizontal padding. The color is the signal — no border, no shadow on the button itself.
- **Hover / Focus:** Background shifts to Bloom Pink (`transition-colors`). No scale change, no shadow — color alone signals the state change.
- **Ghost / Secondary:** Transparent background, Dusty Rose text, hover shifts to a rose-50 background. Used for Clear filters and secondary actions where primary would compete.

### Chips / Tags

- **Style:** Fully rounded pills with 1px Rose Glow border and white background at rest. Selected state flips to solid Petal Pink background with white text.
- **State transition:** Instant color swap (`transition-colors`). No scale change, no shadow — the fill/outline inversion is the full signal.
- **Filter chips:** Identical to tags but respond to click with immediate selected/unselected toggle. The "All" chip deselects when any category chip is selected.

### Cards

- **Corner Style:** 16px radius (`rounded-2xl`). Rounded enough to feel soft, not so round it reads as a pill.
- **Background:** White on the rose-tinted page background. No border (`border-none`). Subtle `shadow-sm` for paper-layer separation.
- **Image treatment:** Full-bleed image filling the card top with `aspect-square` crop. Skeleton loading uses Blush Wash (`bg-rose-100`) with `animate-pulse`.
- **Internal Padding:** 12px horizontal × 12px vertical (`px-3 py-3`) for the text area beneath the image. Compact but never crowded.

### Inputs / Fields

- **Style:** Fully rounded (`rounded-full`), 1px Rose Glow border (`border-rose-100`), white background. Placeholder text in Dusty Rose.
- **Focus:** Ring in Rose Glow (`focus-visible:ring-rose-200`). The rose ring is 2px wide — visible but not aggressive.
- **Search variant:** Includes a leading `Search` icon (Lucide, 14px) in Dusty Rose, positioned 12px from the left edge.

### Navigation

- **Navbar:** Sticky top, Rose Glow bottom border (`border-b border-rose-100`), translucent rose background (`bg-rose-50/70`) with `backdrop-blur-md`. Brand name in Playfair Display italic (`font-serif text-lg italic`) in Berry Ink. Nav link in Dusty Rose at 12px (`text-xs font-medium`).
- **Footer:** Rose Glow top border (`border-t border-rose-100`), light rose background (`bg-rose-50/40`). Center-aligned, 12px text in Dusty Rose with brand name in Petal Pink medium weight.

### Wind Chime (signature)

- **Style:** Fixed-position decorative SVG in the top-right corner (`fixed right-4 top-16`), pointer-events disabled, not selectable. Five pastel bells in rose, mint, lavender, and peach sway independently with CSS `ease-in-out` animation at staggered durations (2.9s–4.1s).
- **Reduced motion:** All bell animations disabled (`animation: none`) under `prefers-reduced-motion: reduce`.

## 6. Do's and Don'ts

### Do:

- **Do** use Petal Pink as the sole interactive accent. One color for all buttons, links, and selected states.
- **Do** tint every page background with rose (`bg-rose-50/30`). The rose wash is the brand's atmospheric signature.
- **Do** use `rounded-full` for buttons and pills, `rounded-2xl` for cards. The shape vocabulary is consistent and soft.
- **Do** use the Playfair Display + DM Sans pairing. No third font family.
- **Do** use emoji as punctuation and emotional tone carriers — they're part of the brand voice, not decoration.
- **Do** cap body line length at 65–75ch for readability.
- **Do** respect `prefers-reduced-motion` — replace all animations with instant transitions or crossfades.
- **Do** keep shadows at `shadow-sm` or lighter. Depth is paper-layer, not architectural.

### Don't:

- **Don't** introduce a second accent color. Lilac and seafoam are gradient companions only — never standalone interactive elements.
- **Don't** use gray-on-white templates or neutral-only surfaces. A page with no rose tint feels off-brand immediately (anti-reference: corporate SaaS).
- **Don't** use bold font weight (700). Hierarchy comes from scale and color, not weight.
- **Don't** use shadows heavier than `shadow-sm`. Heavy drop shadows read as dashboard, not Garden Atelier.
- **Don't** use side-stripe borders (`border-left` or `border-right` > 1px as a colored accent).
- **Don't** use gradient text (`background-clip: text` with gradient background).
- **Don't** use glassmorphism as a decorative default. The navbar's backdrop blur is functional (sticky header over content), not ornamental.
- **Don't** use all-caps body copy. Uppercase is reserved for short labels (≤4 words) and badges.
- **Don't** add tiny uppercase tracked eyebrows above every section. The label style serves metadata and filter contexts — it is not a page rhythm.
- **Don't** default to identical card grids. Vary layout, introduce featured or spanned cards, break the grid with editorial moments.
