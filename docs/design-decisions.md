# CurateBase Design Decisions

## Visual Directions (A, B, C)

Per `CurateBase.md`, three meaningfully different visual directions are planned and implemented as switchable themes in the live application (`data-theme="library" | "notebook" | "compact"`), preserving all options for review and future refinement:

| Option | Theme ID | Concept | Surface & Palette | Typography | Density |
| --- | --- | --- | --- | --- | --- |
| **A (Initial Default)** | `library` | Clean Digital Library / Catalogue | Crisp cool-neutral shelf (`#f6f7f9` background, `#ffffff` cards, `#1f3a5f` slate-navy accent, `#dce1e8` hairlines) | Clean sans-serif UI stack with strong hierarchy and clear metadata columns | Balanced, scannable |
| **B** | `notebook` | Warm Personal Research Notebook | Warm archival paper (`#f7f3eb` background, `#fffdf8` cards, `#2f6d5d` forest-ink accent, `#e5dccb` borders) | Editorial serif headings paired with readable sans-serif metadata & notes | Comfortable reading rhythm |
| **C** | `compact` | Dense Friendly Bookmark Manager | Bright crisp workspace (`#f1f4f8` background, `#ffffff` rows, `#3b5bdb` indigo accent, `#d8dee6` tight rules) | Compact UI sans-serif with monospace host hints | High information density for large libraries |

All three directions:

- Use zero external font CDNs or third-party trackers (system/local font stacks only).
- Maintain WCAG-friendly contrast ratios and visible `:focus-visible` outlines.
- Respect `@media (prefers-reduced-motion: reduce)`.
- Support responsive desktop and mobile viewports (collapsible navigation drawer on narrow screens).

## PlanVisual MCP Connection Status

> **Status: Blocked on interactive MCP authorization / connection (not connected in this session).**

`CurateBase.md` requires using **PlanVisual** (`https://planitvisually.com/mcp`) for the visual planning board and generated brand/visual assets, and explicitly requires honesty if Antigravity cannot connect (never pretend it connected).

### Verified Environment State

1. `~/.gemini/config/mcp_config.json` **already contains** the server entry:
   ```json
   {
     "mcpServers": {
       "planvisual": {
         "url": "https://planitvisually.com/mcp"
       }
     }
   }
   ```
2. The `agy` CLI command is not on `PATH` in this shell session.
3. No `planvisual` MCP tools were exposed or authenticated in this agent session, so a live PlanVisual board could not be created or queried automatically.

### Current Placeholders & How to Replace Them

- **Brand Emblem**: Clean inline SVG placeholder icon representing stacked reference cards / a research shelf. Replace with an exported PlanVisual emblem once approved.
- **Visual Direction Previews**: The landing page renders live-styled preview swatches and notes clearly marking them as placeholders pending PlanVisual board review.
- **App Screenshots**: Real screenshots captured from the running local CurateBase app (using synthetic starter data only) are used in `public/screenshots/`, the landing page, and `README.md`.

### Exact Steps to Complete PlanVisual Integration Later

1. Open **Antigravity → Settings → MCP Servers**.
2. Locate the configured `planvisual` server (`https://planitvisually.com/mcp`) and click **Connect / Authorize**.
3. Complete the browser OAuth sign-in flow at `https://planitvisually.com/`.
4. Re-open this project in Antigravity and ask the agent to create the dedicated **CurateBase** PlanVisual board comparing directions **A (Digital Library)**, **B (Warm Research Notebook)**, and **C (Compact Bookmark Manager)**, preserving all three options and exporting approved logo/imagery into `public/assets/`.
