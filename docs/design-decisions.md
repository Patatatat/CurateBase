# CurateBase Design Decisions

## Selected Visual Direction: B — Warm Personal Research Notebook

> **Approved on PlanVisual:** Selected by the user on [curatebase-visual-direction](https://planitvisually.com/b/curatebase-visual-direction) (option `dir-b-notebook`).

CurateBase uses **Direction B (Warm Personal Research Notebook)** as its default visual identity across the brand emblem, application theme (`data-theme="notebook"`), and GitHub Pages landing page. Directions **A** and **C** are preserved both on the PlanVisual board and as switchable themes in the app sidebar.

| Option | Theme ID | Status | Surface & Palette | Typography | Density |
| --- | --- | --- | --- | --- | --- |
| **B** | `notebook` | **Selected Default** | Warm archival parchment (`#f5f0e6` background, `#fffdf8` cream cards, `#2d6a58` forest-green accent, `#b86a4b` terracotta note rule, `#dfd5c2` sand borders) | Editorial serif headings (`Georgia / Cambria`) paired with readable system sans-serif metadata & notes | Comfortable reading rhythm |
| **A** | `library` | Switchable (preserved on board) | Crisp cool-neutral shelf (`#f4f6f8` background, `#ffffff` cards, `#1f4e79` slate-navy accent, `#d9dfe7` hairlines) | Clean sans-serif UI stack with clear metadata columns | Balanced, scannable |
| **C** | `compact` | Switchable (preserved on board) | Bright crisp workspace (`#eef2f6` background, `#ffffff` rows, `#364fc7` indigo accent, `#d2dae4` tight rules) | Compact UI sans-serif with monospace host hints | High information density for large libraries |

All three directions:

- Use zero external font CDNs or third-party trackers (system/local font stacks only).
- Maintain WCAG-friendly contrast ratios and visible `:focus-visible` outlines.
- Respect `@media (prefers-reduced-motion: reduce)`.
- Support responsive desktop and mobile viewports (collapsible navigation drawer on narrow screens).

## PlanVisual Board & Asset Inventory

- **PlanVisual Board URL:** https://planitvisually.com/b/curatebase-visual-direction
- **Board ID:** `curatebase-visual-direction`
- **Workspace:** `CurateBase`
- **Decision Card:** `choose-direction` (alternatives A, B, and C preserved with interactive HTML mockups; final selection closed with `final-visual-plan` `done` card)

### Assets Used in This Milestone

| Asset Path | Origin | Purpose & Notes |
| --- | --- | --- |
| `src/components/BrandMark.tsx` | Crafted SVG matching approved Direction B concept | Notched archival bookplate & ribbon-bookmark emblem (scales cleanly at all DPIs) |
| `public/assets/direction-b-concept.jpg` | Approved Direction B concept sheet (1280px JPEG, 89 KB) | Displayed on the GitHub Pages landing page Design section |
| `public/screenshots/app-notebook-view.png` | Real screenshot of live CurateBase app (Theme B list view) | Hero screenshot on landing page and `README.md` (synthetic starter data only) |
| `public/screenshots/app-notebook-cards.png` | Real screenshot of live CurateBase app (Theme B compact cards) | Reference screenshot showing Direction B card grid |
| `public/screenshots/app-library-view.png`, `app-cards-view.png` | Real screenshots of Theme A | Preserved reference screenshots of the switchable Digital Library theme |

### Usage & Licensing Note

Generated concept imagery and custom inline SVG assets are used exclusively for CurateBase under the repository's MIT License terms without third-party trademarks or personal data.
