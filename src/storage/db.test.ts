import { describe, expect, it } from 'vitest';
import {
  clearAllLibraryData,
  deleteCollectionAndDetach,
  loadOrSeedLibrary,
  openLibraryDb,
  putCollection,
  putReference,
  STORE_COLLECTIONS,
  STORE_REFERENCES,
} from './db';

describe('IndexedDB storage and migrations', () => {
  it('seeds synthetic starter data once and respects subsequent clearing', async () => {
    const dbName = `curatebase_test_seed_${Date.now()}`;
    const first = await loadOrSeedLibrary(dbName);
    expect(first.collections.length).toBeGreaterThanOrEqual(4);
    expect(first.references.length).toBeGreaterThanOrEqual(10);

    await clearAllLibraryData(dbName);
    const afterClear = await loadOrSeedLibrary(dbName);
    expect(afterClear.collections).toHaveLength(0);
    expect(afterClear.references).toHaveLength(0);
  });

  it('persists CRUD operations and detaches references when deleting a collection', async () => {
    const dbName = `curatebase_test_crud_${Date.now()}`;
    await clearAllLibraryData(dbName);

    await putCollection(
      {
        id: 'c_prog',
        name: 'Programming',
        color: '#2f6f9f',
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
      dbName,
    );
    await putReference(
      {
        id: 'r_one',
        url: 'https://example.com/a',
        normalizedUrl: 'https://example.com/a',
        title: 'Ref A',
        description: 'Desc',
        sourceType: 'article',
        notes: 'Note',
        tags: ['test'],
        collectionIds: ['c_prog'],
        createdAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-12-01T00:00:00.000Z',
      },
      dbName,
    );

    const updated = await deleteCollectionAndDetach('c_prog', dbName);
    expect(updated).toHaveLength(1);
    expect(updated[0]?.collectionIds).toEqual([]);

    const reloaded = await loadOrSeedLibrary(dbName);
    expect(reloaded.collections).toHaveLength(0);
    expect(reloaded.references).toHaveLength(1);
    expect(reloaded.references[0]?.collectionIds).toEqual([]);
  });

  it('upgrades legacy v1 IndexedDB records to v2 schema with normalizedUrl and collectionIds', async () => {
    const dbName = `curatebase_test_migrate_${Date.now()}`;

    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore(STORE_COLLECTIONS, { keyPath: 'id' });
        db.createObjectStore(STORE_REFERENCES, { keyPath: 'id' });
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES], 'readwrite');
        tx.objectStore(STORE_COLLECTIONS).put({
          id: 'c_old',
          name: 'Legacy',
          color: '#2f6f9f',
          createdAt: '2026-11-01T00:00:00.000Z',
          updatedAt: '2026-11-01T00:00:00.000Z',
        });
        tx.objectStore(STORE_REFERENCES).put({
          id: 'r_old',
          url: 'https://EXAMPLE.COM/legacy/',
          title: 'Legacy Entry',
          collectionId: 'c_old',
          tags: ['#old'],
        });
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });

    const upgradedDb = await openLibraryDb(dbName);
    expect(upgradedDb.version).toBe(2);
    upgradedDb.close();

    const loaded = await loadOrSeedLibrary(dbName);
    expect(loaded.references).toHaveLength(1);
    expect(loaded.references[0]?.normalizedUrl).toBe('https://example.com/legacy');
    expect(loaded.references[0]?.collectionIds).toEqual(['c_old']);
    expect(loaded.references[0]?.tags).toEqual(['old']);
  });
});
