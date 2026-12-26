import { describe, expect, it } from 'vitest';
import type { Collection, ReferenceItem } from '../types/models';
import { parseAndValidateJsonImport, serializeLibrary } from './jsonTransfer';

const SAMPLE_COL: Collection = {
  id: 'col_1',
  name: 'Programming',
  color: '#2f6f9f',
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
};

const SAMPLE_REF: ReferenceItem = {
  id: 'ref_1',
  url: 'https://react.dev/reference/react?tab=hooks',
  normalizedUrl: 'https://react.dev/reference/react?tab=hooks',
  title: 'React Hooks',
  description: 'Official reference',
  sourceType: 'documentation',
  notes: 'Keep handy',
  tags: ['react', 'hooks'],
  collectionIds: ['col_1'],
  createdAt: '2026-12-02T00:00:00.000Z',
  updatedAt: '2026-12-02T00:00:00.000Z',
  metadata: { siteName: 'React' },
};

describe('jsonTransfer & migration', () => {
  it('round-trips v2 library exports accurately', () => {
    const raw = serializeLibrary([SAMPLE_COL], [SAMPLE_REF], 'full', '2026-12-20T00:00:00.000Z');
    const preview = parseAndValidateJsonImport(raw, []);

    expect(preview.error).toBeUndefined();
    expect(preview.sourceVersion).toBe(2);
    expect(preview.migratedFromLegacy).toBe(false);
    expect(preview.collections).toEqual([SAMPLE_COL]);
    expect(preview.references).toEqual([SAMPLE_REF]);
    expect(preview.invalidCollections).toHaveLength(0);
    expect(preview.invalidReferences).toHaveLength(0);
  });

  it('migrates legacy v1 exports with singular collectionId and reports invalid entries', () => {
    const legacyV1 = JSON.stringify({
      version: 1,
      collections: [{ id: 'c1', name: 'Legacy Folder', color: 'invalid' }, { name: '' }],
      references: [
        {
          id: 'r1',
          url: 'https://EXAMPLE.COM/guide/',
          title: 'Old Guide',
          collectionId: 'c1',
          tags: ['legacy', '#LEGACY'],
        },
        {
          id: 'r2',
          url: 'javascript:alert(1)',
          title: 'Bad Scheme',
        },
      ],
    });

    const preview = parseAndValidateJsonImport(legacyV1, []);
    expect(preview.error).toBeUndefined();
    expect(preview.sourceVersion).toBe(1);
    expect(preview.migratedFromLegacy).toBe(true);
    expect(preview.collections).toHaveLength(1);
    expect(preview.invalidCollections).toHaveLength(1);
    expect(preview.references).toHaveLength(1);
    expect(preview.invalidReferences).toHaveLength(1);
    expect(preview.references[0]?.collectionIds).toEqual(['c1']);
    expect(preview.references[0]?.normalizedUrl).toBe('https://example.com/guide');
    expect(preview.references[0]?.tags).toEqual(['legacy']);
  });

  it('reports malformed JSON syntax and unsupported future schema versions', () => {
    expect(parseAndValidateJsonImport('{bad json', []).error).toMatch(/Invalid JSON syntax/i);
    expect(
      parseAndValidateJsonImport(JSON.stringify({ schemaVersion: 99, collections: [], references: [] }), []).error,
    ).toMatch(/Unsupported library schema version/i);
  });
});
