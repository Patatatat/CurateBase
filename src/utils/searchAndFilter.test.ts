import { describe, expect, it } from 'vitest';
import { DEFAULT_FILTER_STATE, type Collection, type ReferenceItem } from '../types/models';
import { computeTagCounts, filterAndSortReferences } from './searchAndFilter';

const NOW = Date.parse('2026-12-25T12:00:00.000Z');

const COLS: Collection[] = [
  { id: 'c1', name: 'Programming', color: '#2f6f9f', createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' },
  { id: 'c2', name: 'Design', color: '#7a4b94', createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z' },
];

const REFS: ReferenceItem[] = [
  {
    id: 'r1',
    url: 'https://developer.mozilla.org/docs/IndexedDB',
    normalizedUrl: 'https://developer.mozilla.org/docs/IndexedDB',
    title: 'IndexedDB Reference',
    description: 'Browser storage guide',
    sourceType: 'documentation',
    notes: 'Useful for offline apps',
    tags: ['storage', 'web'],
    collectionIds: ['c1'],
    createdAt: '2026-12-24T12:00:00.000Z',
    updatedAt: '2026-12-24T12:00:00.000Z',
  },
  {
    id: 'r2',
    url: 'https://practicaltypography.com/',
    normalizedUrl: 'https://practicaltypography.com',
    title: 'Practical Typography',
    description: 'Readable spacing rules',
    sourceType: 'article',
    notes: 'Check line length',
    tags: ['design', 'web'],
    collectionIds: ['c2'],
    createdAt: '2026-12-01T12:00:00.000Z',
    updatedAt: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'r3',
    url: 'https://example.org/scratch',
    normalizedUrl: 'https://example.org/scratch',
    title: 'Zeta Idea',
    description: 'Loose note',
    sourceType: 'idea',
    notes: '',
    tags: ['design'],
    collectionIds: [],
    createdAt: '2026-10-01T12:00:00.000Z',
    updatedAt: '2026-12-25T10:00:00.000Z',
  },
];

describe('searchAndFilter', () => {
  it('computes tag counts sorted by frequency then name', () => {
    expect(computeTagCounts(REFS)).toEqual([
      { tag: 'design', count: 2 },
      { tag: 'web', count: 2 },
      { tag: 'storage', count: 1 },
    ]);
  });

  it('supports full-text search across notes, URLs, descriptions, and tags', () => {
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, query: 'offline storage' }, NOW).map((r) => r.id),
    ).toEqual(['r1']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, query: 'mozilla' }, NOW).map((r) => r.id),
    ).toEqual(['r1']);
  });

  it('filters by collection, uncategorized, tags, source type, and date preset', () => {
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, collectionFilter: { kind: 'uncategorized' } }, NOW).map((r) => r.id),
    ).toEqual(['r3']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, selectedTags: ['design', 'web'] }, NOW).map((r) => r.id),
    ).toEqual(['r2']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, sourceType: 'idea' }, NOW).map((r) => r.id),
    ).toEqual(['r3']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, datePreset: '7d' }, NOW).map((r) => r.id),
    ).toEqual(['r1']);
  });

  it('sorts by title, newest, oldest, and source type', () => {
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, sortBy: 'title-asc' }, NOW).map((r) => r.id),
    ).toEqual(['r1', 'r2', 'r3']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, sortBy: 'oldest' }, NOW).map((r) => r.id),
    ).toEqual(['r3', 'r2', 'r1']);
    expect(
      filterAndSortReferences(REFS, COLS, { ...DEFAULT_FILTER_STATE, sortBy: 'source-type' }, NOW).map((r) => r.id),
    ).toEqual(['r2', 'r1', 'r3']);
  });
});
