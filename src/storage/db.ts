import type { Collection, ReferenceItem } from '../types/models';
import { cloneStarterData } from '../data/starterData';
import { upgradeIndexedDbReferenceV1ToV2 } from './migrations';

export const DB_NAME = 'curatebase_db';
export const DB_VERSION = 2;

export const STORE_COLLECTIONS = 'collections';
export const STORE_REFERENCES = 'references';
export const STORE_META = 'meta';

const META_SEEDED_KEY = 'seeded';

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
    tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));
  });
}

function ensureIndexes(refStore: IDBObjectStore): void {
  if (!refStore.indexNames.contains('normalizedUrl')) {
    refStore.createIndex('normalizedUrl', 'normalizedUrl', { unique: false });
  }
  if (!refStore.indexNames.contains('createdAt')) {
    refStore.createIndex('createdAt', 'createdAt', { unique: false });
  }
  if (!refStore.indexNames.contains('sourceType')) {
    refStore.createIndex('sourceType', 'sourceType', { unique: false });
  }
  if (!refStore.indexNames.contains('collectionIds')) {
    refStore.createIndex('collectionIds', 'collectionIds', { unique: false, multiEntry: true });
  }
  if (!refStore.indexNames.contains('tags')) {
    refStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
  }
}

/**
 * Opens the CurateBase IndexedDB database and runs schema upgrades (v0 -> v1 -> v2).
 */
export function openLibraryDb(dbName: string = DB_NAME): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(dbName, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      const tx = request.transaction;
      if (!tx) return;

      const oldVersion = event.oldVersion;

      if (!db.objectStoreNames.contains(STORE_COLLECTIONS)) {
        db.createObjectStore(STORE_COLLECTIONS, { keyPath: 'id' });
      }

      let refStore: IDBObjectStore;
      if (!db.objectStoreNames.contains(STORE_REFERENCES)) {
        refStore = db.createObjectStore(STORE_REFERENCES, { keyPath: 'id' });
      } else {
        refStore = tx.objectStore(STORE_REFERENCES);
      }

      ensureIndexes(refStore);

      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }

      // In-place v1 -> v2 migration for existing reference records
      if (oldVersion === 1) {
        const cursorRequest = refStore.openCursor();
        cursorRequest.onsuccess = () => {
          const cursor = cursorRequest.result;
          if (!cursor) return;
          const raw = cursor.value as Record<string, unknown>;
          const upgraded = upgradeIndexedDbReferenceV1ToV2(raw);
          if (upgraded) {
            cursor.update(upgraded);
          }
          cursor.continue();
        };
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open IndexedDB database'));
  });
}

export interface LibrarySnapshot {
  collections: Collection[];
  references: ReferenceItem[];
  seeded: boolean;
}

/**
 * Loads the complete local library. On the very first run (when the `seeded`
 * meta flag is absent and stores are empty), seeds synthetic starter data so
 * new users immediately understand the app. If the user later clears their
 * library, the `seeded` flag stays true so reloading keeps it empty.
 */
export async function loadOrSeedLibrary(dbName: string = DB_NAME): Promise<LibrarySnapshot> {
  const db = await openLibraryDb(dbName);
  try {
    const readTx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES, STORE_META], 'readonly');
    const [collections, references, seededRecord] = await Promise.all([
      requestToPromise<Collection[]>(readTx.objectStore(STORE_COLLECTIONS).getAll()),
      requestToPromise<ReferenceItem[]>(readTx.objectStore(STORE_REFERENCES).getAll()),
      requestToPromise<{ key: string; value: boolean } | undefined>(
        readTx.objectStore(STORE_META).get(META_SEEDED_KEY),
      ),
    ]);
    await transactionDone(readTx);

    if (!seededRecord && collections.length === 0 && references.length === 0) {
      const starter = cloneStarterData();
      const writeTx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES, STORE_META], 'readwrite');
      const colStore = writeTx.objectStore(STORE_COLLECTIONS);
      const refStore = writeTx.objectStore(STORE_REFERENCES);
      const metaStore = writeTx.objectStore(STORE_META);

      for (const col of starter.collections) colStore.put(col);
      for (const item of starter.references) refStore.put(item);
      metaStore.put({ key: META_SEEDED_KEY, value: true });

      await transactionDone(writeTx);
      return { collections: starter.collections, references: starter.references, seeded: true };
    }

    return { collections, references, seeded: Boolean(seededRecord?.value) };
  } finally {
    db.close();
  }
}

export async function putCollection(
  collection: Collection,
  dbName: string = DB_NAME,
): Promise<void> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction(STORE_COLLECTIONS, 'readwrite');
    tx.objectStore(STORE_COLLECTIONS).put(collection);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

/**
 * Deletes a collection and safely removes its ID from any references that belonged
 * to it (never deleting the references themselves).
 */
export async function deleteCollectionAndDetach(
  collectionId: string,
  dbName: string = DB_NAME,
): Promise<ReferenceItem[]> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES], 'readwrite');
    const colStore = tx.objectStore(STORE_COLLECTIONS);
    const refStore = tx.objectStore(STORE_REFERENCES);

    colStore.delete(collectionId);
    const allRefs = await requestToPromise<ReferenceItem[]>(refStore.getAll());
    const updatedRefs: ReferenceItem[] = [];
    const nowIso = new Date().toISOString();

    for (const item of allRefs) {
      if (item.collectionIds.includes(collectionId)) {
        const updated: ReferenceItem = {
          ...item,
          collectionIds: item.collectionIds.filter((id) => id !== collectionId),
          updatedAt: nowIso,
        };
        refStore.put(updated);
        updatedRefs.push(updated);
      } else {
        updatedRefs.push(item);
      }
    }

    await transactionDone(tx);
    return updatedRefs;
  } finally {
    db.close();
  }
}

export async function putReference(
  reference: ReferenceItem,
  dbName: string = DB_NAME,
): Promise<void> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction(STORE_REFERENCES, 'readwrite');
    tx.objectStore(STORE_REFERENCES).put(reference);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function putManyRecords(
  collections: Collection[],
  references: ReferenceItem[],
  dbName: string = DB_NAME,
): Promise<void> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES], 'readwrite');
    const colStore = tx.objectStore(STORE_COLLECTIONS);
    const refStore = tx.objectStore(STORE_REFERENCES);
    for (const col of collections) colStore.put(col);
    for (const item of references) refStore.put(item);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function deleteReference(id: string, dbName: string = DB_NAME): Promise<void> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction(STORE_REFERENCES, 'readwrite');
    tx.objectStore(STORE_REFERENCES).delete(id);
    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function replaceAllLibraryData(
  collections: Collection[],
  references: ReferenceItem[],
  dbName: string = DB_NAME,
): Promise<void> {
  const db = await openLibraryDb(dbName);
  try {
    const tx = db.transaction([STORE_COLLECTIONS, STORE_REFERENCES, STORE_META], 'readwrite');
    const colStore = tx.objectStore(STORE_COLLECTIONS);
    const refStore = tx.objectStore(STORE_REFERENCES);
    const metaStore = tx.objectStore(STORE_META);

    colStore.clear();
    refStore.clear();
    for (const col of collections) colStore.put(col);
    for (const item of references) refStore.put(item);
    metaStore.put({ key: META_SEEDED_KEY, value: true });

    await transactionDone(tx);
  } finally {
    db.close();
  }
}

export async function clearAllLibraryData(dbName: string = DB_NAME): Promise<void> {
  await replaceAllLibraryData([], [], dbName);
}

export async function resetToStarterLibraryData(dbName: string = DB_NAME): Promise<{
  collections: Collection[];
  references: ReferenceItem[];
}> {
  const starter = cloneStarterData();
  await replaceAllLibraryData(starter.collections, starter.references, dbName);
  return starter;
}
