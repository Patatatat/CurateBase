import { describe, expect, it } from 'vitest';
import type { ReferenceItem } from '../types/models';
import { findDuplicateReference, mergeReferences, normalizeTags } from './duplicates';

const EXISTING: ReferenceItem = {
  id: 'ref_1',
  url: 'https://example.com/docs/',
  normalizedUrl: 'https://example.com/docs',
  title: 'Example Docs',
  description: '',
  sourceType: 'documentation',
  notes: 'Initial reading note.',
  tags: ['docs', 'Web'],
  collectionIds: ['col_1'],
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  metadata: { siteName: 'Example' },
};

describe('duplicate detection and merge', () => {
  it('normalizes tags case-insensitively and strips leading #', () => {
    expect(normalizeTags(['#React', ' react ', 'TypeScript', '', 'typescript'])).toEqual([
      'React',
      'TypeScript',
    ]);
  });

  it('detects duplicates using normalized URLs and respects excludeId', () => {
    expect(findDuplicateReference([EXISTING], 'https://EXAMPLE.COM:443/docs')?.id).toBe('ref_1');
    expect(findDuplicateReference([EXISTING], 'https://example.com/docs', 'ref_1')).toBeUndefined();
    expect(findDuplicateReference([EXISTING], 'https://example.com/docs?page=2')).toBeUndefined();
  });

  it('merges tags, collections, missing description/metadata, and distinct notes without data loss', () => {
    const merged = mergeReferences(
      EXISTING,
      {
        url: 'https://example.com/docs',
        title: 'Duplicate Title',
        description: 'Official documentation for Example.',
        tags: ['web', 'reference'],
        collectionIds: ['col_1', 'col_2'],
        notes: 'Check section 3 later.',
        metadata: { author: 'Docs Team' },
      },
      '2026-12-10T00:00:00.000Z',
    );

    expect(merged.title).toBe('Example Docs');
    expect(merged.description).toBe('Official documentation for Example.');
    expect(merged.tags).toEqual(['docs', 'Web', 'reference']);
    expect(merged.collectionIds).toEqual(['col_1', 'col_2']);
    expect(merged.notes).toBe('Initial reading note.\n\nCheck section 3 later.');
    expect(merged.metadata).toEqual({ siteName: 'Example', author: 'Docs Team' });
    expect(merged.updatedAt).toBe('2026-12-10T00:00:00.000Z');
  });
});
