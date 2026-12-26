# CurateBase — Antigravity Project Brief

## Product concept (working interpretation)

Build **CurateBase**, a personal, local-first library for collecting, organizing, annotating, and revisiting useful links and references. It should feel like a lightweight personal research shelf: users save links, add notes and tags, group items into collections, and quickly retrieve things later.

This is a working interpretation based on the name. Keep it focused on personal curation and retrieval, not a social network, publishing platform, or AI-powered scraper.

## Target user and core value

The target user is a person who accumulates useful websites, articles, videos, tools, documentation pages, repositories, and ideas, then struggles to find them again. CurateBase should make saved references structured and searchable without requiring an account or paid service.

## MVP requirements

1. **Save a reference** by entering a URL, title, description, source type, and optional personal note. Metadata must be editable manually.
2. Create, rename, color-label, and delete collections. Allow one reference to belong to multiple collections.
3. Add tags and support filtering by tag, collection, source type, and date added.
4. Provide fast full-text search across titles, URLs, notes, tags, and descriptions.
5. Provide list and compact card views, with useful sort choices (recently added, title, source type).
6. Add a “quick capture” flow with as few fields as possible, then allow enrichment later.
7. Support browser-bookmark HTML import where practical. Preview the import, let users choose which items to add, handle duplicates, and report invalid entries. Do not overwrite a user's existing library silently.
8. Support JSON export/import so users own their data and can migrate or back it up.
9. Make local-first behavior explicit: all personal library data stays in the browser by default. No account, server, tracking, or external metadata scraping is required.
10. A URL may be opened by the user, but do not fetch arbitrary web pages from the browser to extract metadata: CORS, privacy, and security restrictions make that unreliable. Use manual metadata or a user-triggered supported browser capability only if it works without a backend.
11. Include synthetic starter collections so first-time users understand the product.
12. Add duplicate detection based on normalized URLs, with a user-controlled merge/keep-both decision.

## Recommended implementation direction

- Build a static web app using an open-source TypeScript stack such as Vite + React.
- Use IndexedDB for the reference library, with a small migration/versioning layer. Provide JSON and bookmark-HTML export/import.
- Normalize URLs carefully (for example, remove harmless trailing slashes where appropriate) without destroying meaningful query parameters.
- Keep the data model portable and documented. A reference should have a stable ID, title, URL, source type, notes, tags, collection IDs, created/updated timestamps, and optional user-entered metadata.
- Do not make login, sync, collaboration, browser-extension distribution, or AI summarization part of the MVP. These can be evaluated later without blocking the local product.

## Primary user journey

1. Open CurateBase and create a collection (for example, “Programming references”).
2. Save a URL with a title and quick note.
3. Add tags and place it into one or more collections.
4. Later, search for a remembered topic or phrase.
5. Open the reference, edit its notes, or export the collection/library.

## Visual direction

Use PlanVisual to present three visual concepts: (A) a clean digital library/catalogue, (B) a warm personal research notebook, and (C) a dense but friendly bookmark manager. The interface should prioritize scanning, organization, and search. Wait for the user's choice before implementing the final visual language.

## Acceptance criteria

- Users can create, edit, delete, tag, search, filter, and organize references.
- A reference can belong to more than one collection.
- URL duplicates are detected and handled without silent data loss.
- Bookmark HTML import supports a preview and clear error/duplicate handling.
- JSON export/import round-trips the user's data accurately.
- Reloading the page preserves the local library.
- The app does not require a network API or account to manage saved references.
- Unit tests cover URL normalization, duplicate detection, import validation, and data migration.
- GitHub Pages landing page is deployed and verified.

## Suggested milestone order

1. Repository, data model, app skeleton, and PlanVisual board.
2. Collection and reference CRUD.
3. Tags, search, filters, and sorting.
4. Bookmark HTML import and JSON backup/restore.
5. Accessibility, responsive UI, tests, documentation, and demo data.
6. GitHub Pages landing page, deployment workflow, and final verification.

## Non-negotiable project requirements

These requirements apply to the entire project, not just the first prototype.

### Open-source stack and cost constraints

- Prefer actively maintained, open-source tools and libraries. Use permissive or otherwise compatible open-source dependencies and record their licenses.
- Do not use paid APIs, paid AI APIs, paid databases, paid hosting, subscription-only services, or services that require a credit card to function.
- Do not add a dependency on a proprietary service merely because it has a free tier. The project must remain usable without a surprise bill or a private API key.
- Do not use Vercel, Netlify, or other paid/credit-card-dependent hosting. The public landing page must be deployed using **GitHub Pages**.
- Keep the implementation static-hosting-compatible wherever possible. If a feature genuinely requires a server, first design a useful local-first/static MVP; document the server-dependent feature as a later optional extension. Do not fake backend functionality.
- Pin or document important dependency versions. Avoid unnecessary dependencies.

### GitHub repository and public landing page

1. Create a Git repository for this project and a corresponding GitHub repository named exactly as the project (use the casing in the title of this brief).
2. The source repository should be public because this project is intended to be openly developed. Before the first push, scan the entire commit and working tree for secrets, credentials, personal information, private URLs, machine-specific paths, and accidentally included private files. Never publish them.
3. Add a suitable `.gitignore`, a useful `README.md`, setup/run instructions, feature list, current status, screenshots, contribution notes, and a dependency/license summary.
4. Add an open-source license such as MIT only after checking that all included dependencies/assets are compatible. If a licensing decision is unclear, stop and ask rather than inventing ownership or licensing rights.
5. Create a polished, responsive **GitHub Pages landing page** in the repository. It must explain the product, show its key features, include screenshots or approved PlanVisual-generated imagery, provide a clear link to the repository, and explain how to run/use the project.
6. Deploy the landing page with GitHub Actions and GitHub Pages. Use only free GitHub-hosted capabilities. Configure the correct base path for a project site (`/<repository-name>/`) so assets and routes do not break.
7. Verify the Actions workflow succeeds and the published Pages URL loads. Do not claim it is live until you have actually verified it. If authentication, repository permissions, or Pages settings prevent deployment, finish the local implementation and report the exact remaining manual steps.
8. Keep source code and website content in the repository. Do not place private user data, local database contents, secrets, or personal screenshots in commits.

### PlanVisual is the required visual-planning and asset-generation workflow

Use **PlanVisual** at https://planitvisually.com/ for the project's visual direction and generated visual assets. This is a required part of the workflow, not an optional inspiration link.

1. First check whether the PlanVisual MCP server is already connected in Antigravity.
2. If it is not connected, add it using Antigravity's documented command:

   ```bash
   agy mcp add --type http planvisual https://planitvisually.com/mcp
   ```

   Alternatively, use Antigravity's MCP Servers settings and add this server URL:
   `https://planitvisually.com/mcp`
3. Complete the browser sign-in/authorization flow only with the user's approval. Never ask the user to paste credentials, access tokens, or private authentication codes into project source files.
4. Create a dedicated PlanVisual board for this project. Ask PlanVisual to produce **three meaningfully different visual directions** for the product (and, where applicable, its logo, interface, mascot, environment, character, or sprite style).
5. Present the options to the user and **wait for the user's selection and feedback before committing to a final visual direction or generating a large asset set**. Do not choose on the user's behalf.
6. Record the chosen direction and important feedback in `docs/design-decisions.md` (or an equivalent project design document). Preserve alternatives and rejected paths in the PlanVisual board rather than silently deleting them.
7. Generate/export only the assets needed for the current milestone. Keep assets in organized project folders, check their format and quality, and document any licensing/usage terms supplied by the tool.
8. If Antigravity cannot connect to PlanVisual, do not pretend it did. Explain the exact connection step that is blocked and ask the user to connect it, then continue with clearly marked placeholders only where necessary.

### Security, privacy, quality, and agent behavior

- Inspect the existing workspace and Git state before creating, modifying, or overwriting anything. Preserve existing user work.
- Work in small milestones: plan, implement, test, review, commit, and report. Do not generate the entire product in one unreviewable pass.
- Do not claim that a feature, test, build, repository, push, release, or deployment succeeded unless you ran and verified it.
- No telemetry, analytics, tracking pixels, or data collection by default. Any optional telemetry must be omitted from the MVP unless explicitly approved.
- Do not collect or publish personal information. Use synthetic sample data only. Never commit `.env` files, tokens, cookies, credentials, private exports, or local user data.
- Validate and sanitize imported files and user input. Handle malformed data safely and explain errors clearly.
- Include accessible keyboard navigation, visible focus states, readable contrast, responsive layouts, and reduced-motion support.
- Include tests for important business logic and at least one end-to-end smoke check for the primary user journey.
- Keep documentation accurate. Record known limitations rather than hiding them.
- At the end of each milestone, report what changed, what was tested, test/build results, the commit hash, deployment status, and the next recommended milestone. Do not move into a major new milestone without user approval.
