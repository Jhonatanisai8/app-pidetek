---
name: Nocturnal Atelier
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#393939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1b1b1b'
  surface-container: '#20201f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353535'
  on-surface: '#e5e2e1'
  on-surface-variant: '#c4c7c7'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#8e9192'
  outline-variant: '#444748'
  surface-tint: '#c8c6c5'
  primary: '#c8c6c5'
  on-primary: '#313030'
  primary-container: '#121212'
  on-primary-container: '#7e7d7d'
  inverse-primary: '#5f5e5e'
  secondary: '#e2c28d'
  on-secondary: '#402d05'
  secondary-container: '#5b461c'
  on-secondary-container: '#d3b480'
  tertiary: '#c9c6c0'
  on-tertiary: '#31302c'
  tertiary-container: '#13120e'
  on-tertiary-container: '#7f7d77'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474646'
  secondary-fixed: '#ffdea8'
  secondary-fixed-dim: '#e2c28d'
  on-secondary-fixed: '#271900'
  on-secondary-fixed-variant: '#59431a'
  tertiary-fixed: '#e6e2db'
  tertiary-fixed-dim: '#c9c6c0'
  on-tertiary-fixed: '#1c1c18'
  on-tertiary-fixed-variant: '#484742'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353535'
typography:
  display-hero:
    fontFamily: Bodoni Moda
    fontSize: 72px
    fontWeight: '400'
    lineHeight: 76px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Bodoni Moda
    fontSize: 40px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Bodoni Moda
    fontSize: 48px
    fontWeight: '400'
    lineHeight: 52px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Bodoni Moda
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 36px
    letterSpacing: 0em
  headline-md:
    fontFamily: Bodoni Moda
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 38px
    letterSpacing: 0em
  headline-sm:
    fontFamily: Bodoni Moda
    fontSize: 22px
    fontWeight: '500'
    lineHeight: 28px
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '300'
    lineHeight: 28px
    letterSpacing: -0.01em
  body-md:
    fontFamily: Geist
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-caps:
    fontFamily: Geist
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
    letterSpacing: 0.14em
  price-editorial:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.04em
  technical-mono:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
    letterSpacing: 0.06em
spacing:
  gutter: 1.5rem
  gutter-desktop: 2.5rem
  margin: 1.25rem
  margin-tablet: 2.5rem
  margin-desktop: 5rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 2rem
  space-xl: 4rem
  space-2xl: 8rem
---

## Brand & Style

This design system expresses a nocturnal haute-parfumerie atelier. It occupies the intersection of classical Italian editorial drama and razor-sharp modernist utility. Designed for discerning patrons of bespoke and rare olfactory creations in South America and beyond, the interface channels the exclusivity of a private, midnight salon in Lima.

The aesthetic philosophy is unapologetically architectural and uncompromisingly minimal:
- **Atmospheric Nocturne:** A monolithic, near-black environment creates an intimate sensory cocoon that allows olfactory storytelling, tactile bottle photography, and amber formulations to glow with luminous intensity.
- **Editorial Tension:** Monumental, high-contrast serif headlines evoke the provenance of vintage luxury publications, balanced against clinical, monospaced-adjacent grotesque text for specifications, notes, and pricing.
- **Razor Sharpness:** Abandoning modern web soft-curvatures, the design system implements absolute 90-degree geometry across every viewport, container, divider, and interactive affordance.

## Colors

The color palette is built around deep obsidian tones, punctuated by the muted luminescence of aged champagne gold and pure architectural ivory.

- **Obsidian Core (`#121212`):** The foundational ground for the entire experience. It establishes high depth without falling into cold digital pitch-black.
- **Atelier Neutral (`#1C1C1C`):** Utilized for structural panels, drawers, modular blocks, and interactive card backdrops, offering a 1-step tonal shift from the base.
- **Aged Champagne (`#C6A875`):** The exclusive chromatic accent. Used sparingly for interactive highlights, olfactory classification tags, hover states, and key call-to-actions to convey artisanal refinement without ostentation.
- **Parchment Ivory (`#F7F3EC`):** The primary typographic and high-contrast foreground color, softening harsh pure white while preserving crisp readability.
- **Linear Sand/Taupe (`#2E2A25`):** Boundary borders and dividers run at low contrast to emulate fine architectural scoring rather than heavy UI wireframing.
- **Muted Stone (`#777777`):** Reserved for technical metadata, botanical classifications, volume notations, and inactive states.

## Typography

The typographic tension pairs the sculptural hairlines of **Bodoni Moda** with the hyper-precise, technical neutrality of **Geist**.

- **Editorial Titles:** Bodoni Moda is set strictly in normal or medium weight. It requires breathing room; avoid compressed tracking or heavy line counts. It operates as the haute couture voice of perfume titles, collection names, and manifesto headers.
- **Modernist Interface:** Geist governs functional information. Product descriptions, UI buttons, navigations, olfactory pyramid breakdowns, and pricing use Geist to maintain clinical legibility against deep dark surfaces.
- **Micro-labels and Accents:** All category tags, badges, and step-indicators utilize uppercase `label-caps` with wide tracking (`0.14em`) to establish an archival museum catalog feel.
- **Price Presentation:** Currency notations follow Peruvian convention (`S/.`) and must be styled with uniform tabular numerals using `price-editorial`.

## Layout & Spacing

The layout is built upon an architectural grid with deliberate, generous negative space to evoke fine art galleried curation.

- **Grid Model:** A strict 12-column layout on desktop (`1280px` and above), reflowing to 6 columns on tablet (`768px - 1279px`), and 2 or 4 columns on mobile viewports.
- **Edge Cadence:** Side canvas margins are expansive on desktop (`margin-desktop: 5rem`) to create an enclosed, framed stage. Mobile shifts to a focused `1.25rem` margin.
- **Vertical Spacing:** Modules alternate between compact data grids (`space-md` to `space-lg`) and monumental white space transitions (`space-2xl`) between scent stories and technical specifications.
- **Asymmetric Offsets:** Hero product visualisations align with intentional columnar offsets (e.g., imagery spanning columns 2–7 with narrative text anchored to columns 9–12), reinforcing an editorial magazine spread structure.

## Elevation & Depth

In alignment with the sharp, architectural dark aesthetic, drop shadows and diffuse blurs are eliminated. Depth is communicated strictly through surface tones and fine, precise structural boundaries.

- **Zero Diffusion:** No ambient or blurred shadows (`box-shadow: none`). Light does not bleed in this environment; it is cut cleanly.
- **Tonal Stratification:** 
  - Canvas base sits at `#121212`.
  - Elevated surfaces (flyout cart, quick-view modals, product card hovers) shift to `#1C1C1C`.
  - Floating overlays and dropdown menus step to `#222222`.
- **Low-Contrast Hairlines:** Elevation boundaries are established using 1px solid outlines in `#2E2A25`. Where emphasis is required on hover or active selection, the border shifts to the primary metallic accent `#C6A875`.
- **Image Treatment:** Bottle photography is presented against solid charcoal/black studio settings with zero border-radius, integrating directly into the dark surface.

## Shapes

The geometric directive is absolute: **`roundedness: 0` (Sharp)**.

- Every corner across the system remains strictly at 90 degrees (`border-radius: 0px`).
- Rectangles, lines, and sharp edges mirror the silhouettes of hand-cut crystal flacons, perfume packaging cartons, and bespoke presentation boxes.
- Floating sheets, modal panels, buttons, badges, notifications, and form inputs must never exhibit curved edges.

## Components

### Buttons
- **Primary Action:** Solid Ivory (`#F7F3EC`) background with Carbon Black (`#121212`) text in `label-caps`. 0px radius. Padding: `16px 32px`. On hover, transitions cleanly to Champagne Gold (`#C6A875`) background with `#121212` text.
- **Secondary / Ghost:** Transparent background with 1px solid border in `#2E2A25`, text in Parchment Ivory (`#F7F3EC`). On hover, the border shifts to Champagne Gold (`#C6A875`) with gold text.
- **Text Action:** Unbordered, Geist uppercase with letter-spacing `0.14em`, underlined with a 1px solid line offset by 6px. Underline expands on hover.

### Inputs & Form Fields
- Single-line and multiline fields utilize a bottom-border-only style (1px solid `#2E2A25`) or a full box without radius.
- Background: completely transparent or `#1C1C1C`.
- Text: `#F7F3EC` in `body-md`. Floating labels use `label-caps` in `#777777`.
- Focus State: 1px crisp outline or bottom border in `#C6A875`, zero glow.

### Cards (Fragrance & Editorial)
- Minimalist framing: `#1C1C1C` base or borderless layout over `#121212`.
- Image ratio: 3:4 portrait orientation.
- Price format: Currency mark (`S/.`) followed by the numerical value in `price-editorial` (`S/. 680.00`).
- Card Hover: Subtle 1px inner border in `#2E2A25` transitioning to `#C6A875` with image crossfade or slow 1.02x scale.

### Chips & Olfactory Tags
- Used for scent family categorisation (e.g., *AMBER*, *OUD*, *CITRUS FLORAL*).
- Rectangular blocks with 1px `#2E2A25` border, height 28px, horizontal padding 12px.
- Typography: `technical-mono` uppercase in `#777777`. Selected state: border and text in `#C6A875`.

### Checkboxes & Radios
- Checkbox: Pure 16x16px square, 1px border `#2E2A25`. Checked state filled with `#C6A875` bearing a sharp geometric checkmark in `#121212`.
- Radio: 16x16px outer square (never round), inner 8x8px solid center dot on active selection.

### Olfactory Pyramid Component (Custom)
- A three-tiered architectural grid displaying *Top Notes*, *Heart Notes*, and *Base Notes*.
- Separated by hairline 1px dividers in `#2E2A25`.
- Note names rendered in `body-md` Parchment Ivory, accompanied by extraction method or provenance in `technical-mono` Muted Stone.