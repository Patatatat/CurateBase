# Contributing to CurateBase

Thanks for your interest in contributing to **CurateBase**!

## Guiding Principles

1. **Local-first & zero-cost:** Keep features working statically in the browser with no required backend, paid APIs, accounts, or credit-card-dependent services.
2. **Privacy by default:** Never add telemetry, tracking pixels, external page scraping, or private user data to commits.
3. **Permissive open-source dependencies:** Prefer minimal, actively maintained packages with permissive licenses compatible with MIT.
4. **Accessibility & responsiveness:** Preserve keyboard shortcuts, visible focus outlines, semantic landmarks, contrast, reduced-motion support, and mobile usability.

## Local Workflow

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

## Pull Request Checklist

- [ ] Changes stay focused on a single improvement or fix.
- [ ] New business logic includes Vitest unit tests (`src/**/*.test.ts(x)`).
- [ ] `npm run typecheck`, `npm test`, and `npm run build` all pass locally.
- [ ] No secrets, tokens, personal data, or local machine paths are committed.
- [ ] Documentation (`README.md`, `docs/`) is updated if behavior or schema changed.
