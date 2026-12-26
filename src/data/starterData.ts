import type { Collection, ReferenceItem } from '../types/models';
import { normalizeUrl } from '../utils/url';

const DAY_MS = 24 * 60 * 60 * 1000;
const BASE_TIME = new Date('2026-12-20T12:00:00.000Z').getTime();

function isoDaysAgo(days: number): string {
  return new Date(BASE_TIME - days * DAY_MS).toISOString();
}

/**
 * Completely synthetic starter collections and references using canonical public
 * documentation URLs. No personal user data is included.
 */
export const STARTER_COLLECTIONS: Collection[] = [
  {
    id: 'col_programming',
    name: 'Programming References',
    color: '#2f6f9f',
    description: 'Core language references, web APIs, and engineering guides.',
    createdAt: isoDaysAgo(24),
    updatedAt: isoDaysAgo(2),
  },
  {
    id: 'col_design',
    name: 'Design & Typography',
    color: '#7a4b94',
    description: 'Visual hierarchy, color contrast, accessibility, and type systems.',
    createdAt: isoDaysAgo(21),
    updatedAt: isoDaysAgo(4),
  },
  {
    id: 'col_research',
    name: 'Learning & Research',
    color: '#1f7a6e',
    description: 'Long-form essays, papers, and architecture reading notes.',
    createdAt: isoDaysAgo(18),
    updatedAt: isoDaysAgo(3),
  },
  {
    id: 'col_tools',
    name: 'Developer Tools',
    color: '#b4690e',
    description: 'Open-source utilities, local-first libraries, and build tooling.',
    createdAt: isoDaysAgo(15),
    updatedAt: isoDaysAgo(1),
  },
];

function ref(
  id: string,
  url: string,
  title: string,
  description: string,
  sourceType: ReferenceItem['sourceType'],
  notes: string,
  tags: string[],
  collectionIds: string[],
  daysAgo: number,
  metadata?: ReferenceItem['metadata'],
): ReferenceItem {
  const created = isoDaysAgo(daysAgo);
  return {
    id,
    url,
    normalizedUrl: normalizeUrl(url),
    title,
    description,
    sourceType,
    notes,
    tags,
    collectionIds,
    createdAt: created,
    updatedAt: created,
    ...(metadata ? { metadata } : {}),
  };
}

export const STARTER_REFERENCES: ReferenceItem[] = [
  ref(
    'ref_mdn_indexeddb',
    'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
    'MDN — IndexedDB API',
    'Client-side transactional database guide for storing significant amounts of structured data in the browser.',
    'documentation',
    'Handy reference for multiEntry indexes and versionchange upgrade transactions.',
    ['indexeddb', 'storage', 'web-platform'],
    ['col_programming'],
    1,
    { siteName: 'MDN Web Docs' },
  ),
  ref(
    'ref_ts_handbook',
    'https://www.typescriptlang.org/docs/handbook/intro.html',
    'TypeScript Handbook',
    'Official introduction and guide covering strict typing, narrowing, generics, and utility types.',
    'documentation',
    'Bookmark the narrowing chapter for discriminated union patterns.',
    ['typescript', 'reference', 'types'],
    ['col_programming'],
    3,
    { siteName: 'TypeScript' },
  ),
  ref(
    'ref_wcag_quickref',
    'https://www.w3.org/WAI/WCAG22/quickref/',
    'How to Meet WCAG 2.2 (Quick Reference)',
    'Filterable checklist of Web Content Accessibility Guidelines criteria and sufficient techniques.',
    'documentation',
    'Use this to double-check focus-visible contrast and keyboard trap rules.',
    ['accessibility', 'wcag', 'a11y'],
    ['col_design', 'col_programming'],
    5,
    { author: 'W3C WAI', siteName: 'W3C' },
  ),
  ref(
    'ref_local_first',
    'https://www.inkandswitch.com/local-first/',
    'Local-First Software: You Own Your Data',
    'Foundational essay examining ownership, offline capability, and longevity in personal software.',
    'paper',
    'Great articulation of why browser-owned storage + portable export matters.',
    ['local-first', 'architecture', 'essay'],
    ['col_research'],
    8,
    { author: 'Ink & Switch', publishedDate: '2019-04' },
  ),
  ref(
    'ref_vite_guide',
    'https://vite.dev/guide/',
    'Vite Getting Started Guide',
    'Configuration reference for static builds, multi-page HTML entry points, and base paths.',
    'tool',
    'Check the "Deploying a Static Site" section when configuring GitHub Pages base URLs.',
    ['vite', 'build', 'static-hosting'],
    ['col_tools', 'col_programming'],
    10,
    { siteName: 'Vite' },
  ),
  ref(
    'ref_vitest_docs',
    'https://vitest.dev/guide/',
    'Vitest Testing Guide',
    'Fast Vite-native unit testing framework documentation with jsdom and coverage setup.',
    'repository',
    'Pairs cleanly with @testing-library/react and fake-indexeddb for storage tests.',
    ['testing', 'vitest', 'open-source'],
    ['col_tools'],
    12,
    { siteName: 'Vitest' },
  ),
  ref(
    'ref_practical_typography',
    'https://practicaltypography.com/summary-of-key-rules.html',
    'Summary of Key Rules — Practical Typography',
    'Concise reference on line length, leading, spacing, and readable body text on screens.',
    'article',
    'Aim for 60–75 characters per line on reading and note surfaces.',
    ['typography', 'reading', 'design'],
    ['col_design'],
    14,
    { author: 'Matthew Butterick', siteName: 'Practical Typography' },
  ),
  ref(
    'ref_lucide_icons',
    'https://lucide.dev/icons/',
    'Lucide Icon Library',
    'Clean, consistent, ISC-licensed open-source SVG icon set for web interfaces.',
    'tool',
    'Keep stroke width uniform at 1.75–2px across sidebar and toolbar buttons.',
    ['icons', 'svg', 'open-source'],
    ['col_design', 'col_tools'],
    16,
    { siteName: 'Lucide' },
  ),
  ref(
    'ref_react_docs',
    'https://react.dev/reference/react',
    'React API Reference',
    'Official reference for hooks, state synchronization, and accessible UI patterns in React 19.',
    'documentation',
    'Revisit useCallback/useMemo guidance before optimizing large list views.',
    ['react', 'hooks', 'reference'],
    ['col_programming'],
    22,
    { siteName: 'React' },
  ),
  ref(
    'ref_sqlite_arch',
    'https://www.sqlite.org/arch.html',
    'Architecture of SQLite',
    'Classic overview of single-file, zero-configuration embedded database design.',
    'paper',
    'Interesting comparison point against IndexedDB object stores and portable JSON snapshots.',
    ['databases', 'architecture', 'reading'],
    ['col_research', 'col_programming'],
    35,
    { siteName: 'SQLite' },
  ),
  ref(
    'ref_web_archive',
    'https://archive.org/web/',
    'Internet Archive Wayback Machine',
    'Historical web snapshot archive useful for citing or checking older reference articles.',
    'website',
    'Good backup idea when noting an external article that might later move.',
    ['archiving', 'links', 'research'],
    ['col_research'],
    52,
    { siteName: 'Internet Archive' },
  ),
  ref(
    'ref_shelf_idea',
    'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog',
    'Explore Native HTML <dialog> Accessibility',
    'Investigate whether future iterations can adopt native modal dialog focus trapping and backdrop handling.',
    'idea',
    'Note to self: compare native dialog top-layer support across mobile browsers before switching.',
    ['html', 'accessibility', 'idea'],
    [],
    4,
    { siteName: 'MDN Web Docs' },
  ),
];

export function cloneStarterData(): {
  collections: Collection[];
  references: ReferenceItem[];
} {
  return {
    collections: STARTER_COLLECTIONS.map((c) => ({ ...c })),
    references: STARTER_REFERENCES.map((r) => ({
      ...r,
      tags: [...r.tags],
      collectionIds: [...r.collectionIds],
      ...(r.metadata ? { metadata: { ...r.metadata } } : {}),
    })),
  };
}
