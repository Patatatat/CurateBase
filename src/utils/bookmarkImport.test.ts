import { describe, expect, it } from 'vitest';
import type { ReferenceItem } from '../types/models';
import { parseBookmarkHtml } from './bookmarkImport';

const EXISTING: ReferenceItem[] = [
  {
    id: 'ref_existing',
    url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
    normalizedUrl: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
    title: 'MDN IndexedDB',
    description: '',
    sourceType: 'documentation',
    notes: '',
    tags: [],
    collectionIds: [],
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  },
];

describe('parseBookmarkHtml', () => {
  it('parses folders, tags, descriptions, dates, duplicates, and invalid entries', () => {
    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
    <TITLE>Bookmarks</TITLE>
    <H1>Bookmarks</H1>
    <DL><p>
      <DT><H3>Bookmarks Bar</H3>
      <DL><p>
        <DT><H3>Engineering</H3>
        <DL><p>
          <DT><A HREF="https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/" ADD_DATE="1700000000" TAGS="storage,web">IndexedDB Guide</A>
          <DD>Browser database API
          <DT><A HREF="https://vite.dev/guide/" ADD_DATE="1700000100" TAGS="build,vite">Vite Guide</A>
          <DD>Fast static bundler
          <DT><A HREF="https://vite.dev/guide">Vite Duplicate In File</A>
          <DT><A HREF="javascript:void(0)">Unsafe Bookmarklet</A>
          <DT><A HREF="chrome://settings">Internal Browser Page</A>
        </DL><p>
      </DL><p>
    </DL><p>`;

    const result = parseBookmarkHtml(html, EXISTING, '2026-12-20T00:00:00.000Z');
    expect(result.entries).toHaveLength(3);
    expect(result.invalidEntries).toHaveLength(2);
    expect(result.folderNames).toEqual(['Engineering']);
    expect(result.duplicateCount).toBe(2);

    const existingDup = result.entries.find((e) => e.title === 'IndexedDB Guide');
    expect(existingDup?.duplicateOfId).toBe('ref_existing');
    expect(existingDup?.selected).toBe(false);
    expect(existingDup?.tags).toEqual(['storage', 'web']);
    expect(existingDup?.description).toBe('Browser database API');
    expect(existingDup?.folderName).toBe('Engineering');

    const fresh = result.entries.find((e) => e.title === 'Vite Guide');
    expect(fresh?.selected).toBe(true);
    expect(fresh?.duplicateOfId).toBeNull();
    expect(fresh?.duplicateWithinFile).toBe(false);

    const inFileDup = result.entries.find((e) => e.title === 'Vite Duplicate In File');
    expect(inFileDup?.duplicateWithinFile).toBe(true);
    expect(inFileDup?.selected).toBe(false);

    expect(result.invalidEntries.map((i) => i.lineLabel)).toEqual([
      'Unsafe Bookmarklet',
      'Internal Browser Page',
    ]);
  });
});
