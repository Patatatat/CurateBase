# CurateBase

> A personal, local-first web library for collecting, organizing, annotating, and revisiting useful links and references — stored right in your browser with no account, server, or tracking required.

- **Public Landing Page:** https://patatatat.github.io/CurateBase/
- **Launch CurateBase App:** https://patatatat.github.io/CurateBase/app.html
- **Repository:** https://github.com/Patatatat/CurateBase

![CurateBase Warm Personal Research Notebook view](public/screenshots/app-notebook-view.png)

## Key Features

- **Save & Enrich References:** Store a URL, title, description, source type (`article`, `documentation`, `video`, `repository`, `tool`, `website`, `paper`, `idea`), personal notes, tags, and optional metadata (author, site name, published date).
- **Quick Capture Flow:** Paste a URL and hit Enter with optional title and quick note, then enrich details later.
- **Color-Labeled Multi-Collections:** Create, rename, recolor, and delete collections. One reference can belong to multiple collections; deleting a collection safely detaches its references without deleting them.
- **Tags, Search, Filters & Sorting:** Fast full-text multi-term search across titles, URLs, descriptions, notes, tags, and collection names. Filter by collection, uncategorized items, multiple tags, source type, or date added. Switch between **List** and **Compact Card** views and sort by recently added, oldest, recently updated, title, or source type.
- **Normalized URL Duplicate Detection:** Strips harmless trailing slashes and default ports while **preserving meaningful query parameters**, then lets you choose **Merge**, **Keep Both**, or **Cancel** without silent data loss.
- **Browser Bookmark HTML Import:** Preview Netscape bookmark HTML exports (Chrome, Firefox, Edge, Safari, Brave), map folders to collections, select items to import, handle duplicates, and view invalid URL reports before committing.
- **Portable JSON Backup & Restore:** Export your entire library or a single collection as versioned JSON (`schemaVersion: 2`). Imports validate records, preview duplicates, and automatically migrate legacy `v1` exports.
- **Three Switchable Visual Directions:** Defaults to **B · Warm Personal Research Notebook** (selected on [PlanVisual](https://planitvisually.com/b/curatebase-visual-direction)), with **A · Clean Digital Library** and **C · Dense Bookmark Manager** switchable anytime in the sidebar.
- **Keyboard Shortcuts & Accessibility:** `/` focuses search, `n` focuses quick capture, `Escape` closes modals, visible `:focus-visible` outlines, skip link, semantic landmarks, responsive mobile drawer, and `prefers-reduced-motion` support.
- **100% Local-First Privacy:** All data stays inside your browser's IndexedDB. CurateBase does **not** fetch arbitrary external pages for metadata, does **not** require a login or backend, and contains **no telemetry or analytics**.

## Current Status

MVP features (Milestones 1–6) are implemented, tested (unit + storage migration + E2E user journey), built as a static GitHub Pages bundle, and documented.

### Visual Direction & PlanVisual Board

The visual direction was explored and approved on **PlanVisual**: https://planitvisually.com/b/curatebase-visual-direction.

- **Selected Default:** **Direction B — Warm Personal Research Notebook** (parchment `#f5f0e6`, cream cards `#fffdf8`, forest-green `#2d6a58`, terracotta note rules `#b86a4b`, editorial serif headings, and bookplate ribbon-bookmark emblem).
- **Preserved Alternatives:** Directions **A (Clean Digital Library)** and **C (Dense Friendly Bookmark Manager)** remain preserved on the PlanVisual board and switchable inside the app sidebar.
- See [`docs/design-decisions.md`](docs/design-decisions.md) for the full asset inventory and design notes.

## Getting Started (Local Development)

Requires **Node.js 20+** and **npm**.

```bash
git clone https://github.com/Patatatat/CurateBase.git
cd CurateBase
npm install
npm run dev
```

Open:
- Landing page: `http://localhost:5173/`
- CurateBase app: `http://localhost:5173/app.html`

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run typecheck` | Run strict TypeScript type checking (`tsc --noEmit`) |
| `npm test` | Run unit, storage migration, and E2E tests via Vitest |
| `npm run build` | Build static multi-page site into `dist/` (configured for `/CurateBase/`) |
| `npm run preview` | Preview the production build locally |

## Architecture & Data Portability

- See [`docs/data-model.md`](docs/data-model.md) for the portable JSON schema, IndexedDB stores/indexes, URL normalization rules, and `v1 → v2` migration guide.
- See [`docs/design-decisions.md`](docs/design-decisions.md) for the three visual directions and PlanVisual status.

## Known Limitations

- **Per-browser storage:** Because there is no cloud account or sync server by design, libraries live in the current browser profile's IndexedDB. Use **Backup & JSON** to move or back up your library across devices/browsers.
- **No automatic URL scraping:** External web pages are never fetched from the browser due to CORS, privacy, and security restrictions. Metadata is entered manually or imported from browser bookmarks/JSON.
- **No browser extension yet:** Quick Capture runs inside the web app.

## Contributing

Contributions are welcome! Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

## Dependencies & Licenses

All direct and transitive installed dependencies were audited and use permissive open-source licenses (`MIT`, `MIT-0`, `Apache-2.0`, `ISC`, `BSD-2-Clause`, `BSD-3-Clause`, `CC-BY-4.0`).

| Package | Version | Role | License |
| --- | --- | --- | --- |
| `react` | `19.1.0` | UI library | MIT |
| `react-dom` | `19.1.0` | DOM renderer | MIT |
| `lucide-react` | `0.511.0` | Open-source SVG icons | ISC |
| `vite` | `6.3.5` | Dev server & static bundler (dev) | MIT |
| `@vitejs/plugin-react` | `4.5.2` | React Vite plugin (dev) | MIT |
| `typescript` | `5.8.3` | Static type checker (dev) | Apache-2.0 |
| `vitest` | `3.1.4` | Test runner (dev) | MIT |
| `jsdom` | `26.1.0` | DOM environment for tests (dev) | MIT |
| `fake-indexeddb` | `6.0.1` | In-memory IndexedDB for tests (dev) | Apache-2.0 |
| `@testing-library/react` | `16.3.0` | Component testing utilities (dev) | MIT |
| `@testing-library/user-event` | `14.6.1` | User interaction simulation (dev) | MIT |
| `@testing-library/jest-dom` | `6.6.3` | DOM matchers (dev) | MIT |

## License

Released under the [MIT License](LICENSE).
