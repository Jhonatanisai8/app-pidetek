---
name: Retail SaaS Platform
colors:
  surface: '#fef7ff'
  surface-dim: '#dfd7e2'
  surface-bright: '#fef7ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f9f1fc'
  surface-container: '#f3ebf6'
  surface-container-high: '#eee5f0'
  surface-container-highest: '#e8e0eb'
  on-surface: '#1e1a22'
  on-surface-variant: '#41474e'
  inverse-surface: '#332f37'
  inverse-on-surface: '#f6eef9'
  outline: '#72787e'
  outline-variant: '#c1c7ce'
  surface-tint: '#306386'
  primary: '#003f60'
  on-primary: '#ffffff'
  primary-container: '#22577a'
  on-primary-container: '#9cccf4'
  inverse-primary: '#9bccf4'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#82f6bf'
  on-secondary-container: '#00714d'
  tertiary: '#004445'
  on-tertiary: '#ffffff'
  tertiary-container: '#005d5e'
  on-tertiary-container: '#72d7d9'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#cbe6ff'
  primary-fixed-dim: '#9bccf4'
  on-primary-fixed: '#001e30'
  on-primary-fixed-variant: '#114b6d'
  secondary-fixed: '#85f8c2'
  secondary-fixed-dim: '#67dca7'
  on-secondary-fixed: '#002114'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#8ff3f4'
  tertiary-fixed-dim: '#72d6d8'
  on-tertiary-fixed: '#002020'
  on-tertiary-fixed-variant: '#004f51'
  background: '#fef7ff'
  on-background: '#1e1a22'
  surface-variant: '#e8e0eb'
typography:
  display:
    fontFamily: Roboto Flex
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Roboto Flex
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Roboto Flex
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Roboto Flex
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  kpi-metric:
    fontFamily: Roboto Flex
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.02em
  body-lg:
    fontFamily: Roboto Flex
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Roboto Flex
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Roboto Flex
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-md:
    fontFamily: Roboto Flex
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Roboto Flex
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

The design system establishes a focused, reassuring, and highly legible environment tailored for independent retail entrepreneurs across verticals such as fashion, beauty, footwear, and consumer electronics. The interface minimizes cognitive friction, projecting structural stability, operational clarity, and financial transparency.

### Design Movement: Modern Corporate Utility
The aesthetic balances utilitarian clarity with contemporary SaaS polish. Rather than employing heavy shadows or aggressive gradients, visual structure is achieved through crisp geometric framing, deliberate whitespace, and high typographic contrast. The UI conveys reliability and straightforward professionalism, allowing business metrics—such as cash flow, inventory movement, and sales trajectories—to lead the user experience.

## Colors

The palette balances authority and commercial positivity while ensuring high legibility for day-to-day transaction processing and inventory tracking.

### Hierarchy & Functional Roles
- **Primary Brand (`#22577A`):** Anchors core actions, persistent navigation sidebars, table headers, and focused inputs.
- **Secondary / Success Indicator (`#57CC99`):** Dedicated exclusively to positive status tags (e.g., "Entregado", "Disponible"), positive metric deltas (`+15.4%`), and completed state indicators.
- **Dark Neutral / Typography (`#0C0910`):** Provides sharp legibility across all primary text, headings, and high-emphasis interface elements against neutral backgrounds.
- **Surface & Backgrounds:** The application canvas uses `#F5F8FA` to prevent screen glare during long working sessions, while elevated surfaces and metric cards utilize `#FFFFFF` to group and highlight data.
- **Structural Outlines:** Subtle border tones (`#E2E8F0` and `#E5E7EB`) define card perimeters and data rows without visual clutter.

## Typography

The design system relies entirely on `Roboto Flex` to maintain absolute visual consistency across operational workflows, financial figures, data tables, and input forms.

### Metric and Number Formatting
- All Peruvian Soles currency representations (`S/.`) must pair with bold numerical weights (`fontWeight: 700`) using tabular figures to ensure numbers align vertically in summary tables and KPI tiles.
- Micro-badges, table headers, and status flags utilize `label-sm` with slight positive tracking (`0.02em`) to maximize readability at smaller scales.

## Layout & Spacing

The layout is built upon an adaptive 12-column fluid grid tailored for dashboard analytics, inventory catalogs, and POS transactions.

### Grid & Responsiveness
- **Desktop (1024px+):** Fixed 260px left navigation rail paired with a 12-column dynamic work canvas. Columns maintain a `1.5rem` gutter with a canvas outer margin of `2rem`.
- **Tablet (768px - 1023px):** Left navigation collapses to an icon-only rail or drawer. Outer canvas margin shifts to `1.5rem`, while metric cards reflow into 2-column or 3-column rows.
- **Mobile (< 768px):** Single-column stack with `1rem` edge margins and gutters. Tables switch to horizontally scrollable views or modular card stacks to prevent horizontal overflow.

## Elevation & Depth

Visual depth is achieved through low-contrast surface outlines paired with ambient, tinted drop shadows to keep the workspace clean and unencumbered.

### Elevation Levels
- **Level 0 (Flat Canvas):** `#F5F8FA` background, completely flat without shadow.
- **Level 1 (Cards & Data Panels):** `#FFFFFF` surface accompanied by a 1px solid border (`#E2E8F0`) and an ambient shadow: `box-shadow: 0 1px 3px rgba(12, 9, 16, 0.04), 0 4px 12px rgba(12, 9, 16, 0.02)`.
- **Level 2 (Popovers, Dropdowns, Flyouts):** `#FFFFFF` surface with elevated drop shadow: `box-shadow: 0 4px 16px rgba(12, 9, 16, 0.08), 0 1px 2px rgba(12, 9, 16, 0.04)`.
- **Level 3 (Modals & Drawers):** High-priority focus overlays with a neutral backdrop scrim (`rgba(12, 9, 16, 0.40)`) and structural depth: `box-shadow: 0 12px 32px rgba(12, 9, 16, 0.12)`.

## Shapes

With a base roundedness index of `2`, interface components use structured curves that feel modern without compromising dense grid alignment.

### Radius System
- **Base Components (Inputs, Buttons, Micro-badges):** `0.5rem` (8px) radius ensures buttons and fields maintain crisp definitions.
- **Card Containers & Modal Dialogs:** `0.75rem` to `1rem` (12px to 16px) radius softens prominent structural panels.
- **Tags & Status Pills:** Fully rounded / pill shapes (`9999px`) are reserved for compact status tags (`Entregado`, `Bajo Stock`) to clearly separate analytical metadata from interactive rectangular controls.

## Components

### Buttons
- **Primary:** Filled `#22577A` background with `#FFFFFF` text. Height of 40px for desktop workflows, 44px for touch environments. Hover state applies an intentional darken step to `#1a435e`.
- **Secondary / Subtle:** `#FFFFFF` background with a 1px border in `#E2E8F0`, `#22577A` text, and subtle hover transition to `#F5F8FA`.
- **Positive Action:** Filled `#57CC99` with `#0C0910` text for direct transaction completions or sales closure steps.

### Metric & KPI Cards
- Standard white card container with 1px `#E2E8F0` border and `0.75rem` border radius.
- Includes a top-row label (`label-md`), large tabular numeric value formatted with `S/.` currency indicator, and a bottom row displaying directional indicators (e.g., `#57CC99` badge showing `+15.4%`).

### Chips & Micro-Badges
- Status pills have a compact vertical padding (`space-xs`) and horizontal padding (`space-sm`), displaying in uppercase or capitalized `label-sm`.
- Positive indicators (`Entregado`, `Pagado`, `Disponible`) utilize a light emerald wash (`#57CC99` at 15% opacity) with a solid `#2d825f` text color to guarantee high-contrast legibility.

### Data Tables
- Header row styled with an off-white background (`#F5F8FA`), `#0C0910` medium text, and a crisp bottom border.
- Row heights set to 48px to accommodate dense commercial inventory rows comfortably. Alternating rows remain white, with a gentle hover highlight (`#F8FAFC`).

### Input Fields & Search Bars
- Standard text input uses a `#FFFFFF` fill, 1px `#E2E8F0` border, `0.5rem` radius, and 40px height.
- Active/Focused state swaps the border to `#22577A` with an ambient focus ring (`0 0 0 3px rgba(34, 87, 122, 0.15)`). Placeholders sit in `#8F9CA8`.