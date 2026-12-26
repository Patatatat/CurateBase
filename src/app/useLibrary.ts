import { useCallback, useEffect, useState } from 'react';
import type {
  Collection,
  CollectionDraft,
  DuplicatePolicy,
  ReferenceDraft,
  ReferenceItem,
} from '../types/models';
import {
  clearAllLibraryData,
  DB_NAME,
  deleteCollectionAndDetach,
  deleteReference,
  loadOrSeedLibrary,
  putCollection,
  putManyRecords,
  putReference,
  replaceAllLibraryData,
  resetToStarterLibraryData,
} from '../storage/db';
import { findDuplicateReference, mergeReferences, normalizeTags } from '../utils/duplicates';
import { deriveFallbackTitle, validateAndFormatUrl } from '../utils/url';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export interface SaveReferenceResult {
  status: 'saved' | 'duplicate' | 'error';
  error?: string;
  existing?: ReferenceItem;
  normalizedDraft?: ReferenceDraft;
  savedItem?: ReferenceItem;
}

export function useLibrary(dbName: string = DB_NAME) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const snapshot = await loadOrSeedLibrary(dbName);
      setCollections(snapshot.collections);
      setReferences(snapshot.references);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your local browser library from IndexedDB.',
      );
    } finally {
      setLoading(false);
    }
  }, [dbName]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const saveCollection = useCallback(
    async (draft: CollectionDraft, existingId?: string): Promise<Collection> => {
      const nowIso = new Date().toISOString();
      const existing = existingId ? collections.find((c) => c.id === existingId) : undefined;
      const collection: Collection = {
        id: existing ? existing.id : generateId('col'),
        name: draft.name.trim(),
        color: draft.color.trim() || '#2f6f9f',
        ...(draft.description?.trim() ? { description: draft.description.trim() } : {}),
        createdAt: existing ? existing.createdAt : nowIso,
        updatedAt: nowIso,
      };
      await putCollection(collection, dbName);
      setCollections((prev) =>
        existing
          ? prev.map((c) => (c.id === collection.id ? collection : c))
          : [...prev, collection],
      );
      return collection;
    },
    [collections, dbName],
  );

  const removeCollection = useCallback(
    async (collectionId: string): Promise<void> => {
      const updatedRefs = await deleteCollectionAndDetach(collectionId, dbName);
      setCollections((prev) => prev.filter((c) => c.id !== collectionId));
      setReferences(updatedRefs);
    },
    [dbName],
  );

  const saveReference = useCallback(
    async (
      draft: ReferenceDraft,
      options?: { existingId?: string; allowDuplicate?: boolean },
    ): Promise<SaveReferenceResult> => {
      const urlCheck = validateAndFormatUrl(draft.url);
      if (!urlCheck.valid) {
        return { status: 'error', error: urlCheck.error };
      }

      if (!options?.allowDuplicate) {
        const duplicate = findDuplicateReference(
          references,
          urlCheck.formattedUrl,
          options?.existingId,
        );
        if (duplicate) {
          return {
            status: 'duplicate',
            existing: duplicate,
            normalizedDraft: {
              ...draft,
              url: urlCheck.formattedUrl,
              title: draft.title?.trim() || deriveFallbackTitle(urlCheck.formattedUrl),
            },
          };
        }
      }

      const nowIso = new Date().toISOString();
      const existing = options?.existingId
        ? references.find((r) => r.id === options.existingId)
        : undefined;

      const metadata =
        draft.metadata &&
        (draft.metadata.author?.trim() ||
          draft.metadata.siteName?.trim() ||
          draft.metadata.publishedDate?.trim())
          ? {
              ...(draft.metadata.author?.trim() ? { author: draft.metadata.author.trim() } : {}),
              ...(draft.metadata.siteName?.trim()
                ? { siteName: draft.metadata.siteName.trim() }
                : {}),
              ...(draft.metadata.publishedDate?.trim()
                ? { publishedDate: draft.metadata.publishedDate.trim() }
                : {}),
            }
          : undefined;

      const item: ReferenceItem = {
        id: existing ? existing.id : generateId('ref'),
        url: urlCheck.formattedUrl,
        normalizedUrl: urlCheck.normalizedUrl,
        title: draft.title?.trim() || deriveFallbackTitle(urlCheck.formattedUrl),
        description: draft.description?.trim() ?? '',
        sourceType: draft.sourceType ?? existing?.sourceType ?? 'website',
        notes: draft.notes?.trim() ?? '',
        tags: normalizeTags(draft.tags ?? []),
        collectionIds: Array.from(new Set(draft.collectionIds ?? [])),
        createdAt: existing ? existing.createdAt : draft.createdAt ?? nowIso,
        updatedAt: nowIso,
        ...(metadata ? { metadata } : {}),
      };

      await putReference(item, dbName);
      setReferences((prev) =>
        existing ? prev.map((r) => (r.id === item.id ? item : r)) : [item, ...prev],
      );
      return { status: 'saved', savedItem: item };
    },
    [references, dbName],
  );

  const mergeIntoExisting = useCallback(
    async (existing: ReferenceItem, incoming: ReferenceDraft): Promise<ReferenceItem> => {
      const merged = mergeReferences(existing, incoming);
      await putReference(merged, dbName);
      setReferences((prev) => prev.map((r) => (r.id === merged.id ? merged : r)));
      return merged;
    },
    [dbName],
  );

  const removeReference = useCallback(
    async (id: string): Promise<void> => {
      await deleteReference(id, dbName);
      setReferences((prev) => prev.filter((r) => r.id !== id));
    },
    [dbName],
  );

  const importRecords = useCallback(
    async (
      incomingCollections: Collection[],
      incomingReferences: ReferenceItem[],
      mode: 'merge' | 'replace',
      duplicatePolicy: DuplicatePolicy = 'skip',
    ): Promise<{ addedRefs: number; mergedRefs: number; skippedRefs: number; addedCols: number }> => {
      if (mode === 'replace') {
        await replaceAllLibraryData(incomingCollections, incomingReferences, dbName);
        setCollections(incomingCollections);
        setReferences(incomingReferences);
        return {
          addedRefs: incomingReferences.length,
          mergedRefs: 0,
          skippedRefs: 0,
          addedCols: incomingCollections.length,
        };
      }

      // Safe merge mode
      const colById = new Map<string, Collection>(collections.map((c) => [c.id, c]));
      const colByName = new Map<string, Collection>(
        collections.map((c) => [c.name.trim().toLowerCase(), c]),
      );
      const idRemap = new Map<string, string>();
      const colsToWrite: Collection[] = [];
      let addedCols = 0;

      for (const incomingCol of incomingCollections) {
        const byId = colById.get(incomingCol.id);
        const byName = colByName.get(incomingCol.name.trim().toLowerCase());
        if (byId) {
          idRemap.set(incomingCol.id, byId.id);
        } else if (byName) {
          idRemap.set(incomingCol.id, byName.id);
        } else {
          idRemap.set(incomingCol.id, incomingCol.id);
          colById.set(incomingCol.id, incomingCol);
          colByName.set(incomingCol.name.trim().toLowerCase(), incomingCol);
          colsToWrite.push(incomingCol);
          addedCols += 1;
        }
      }

      const refByNorm = new Map<string, ReferenceItem>(
        references.map((r) => [r.normalizedUrl, r]),
      );
      const refMap = new Map<string, ReferenceItem>(references.map((r) => [r.id, r]));
      const refsToWrite: ReferenceItem[] = [];
      let addedRefs = 0;
      let mergedRefs = 0;
      let skippedRefs = 0;
      const nowIso = new Date().toISOString();

      for (const incomingRef of incomingReferences) {
        const remappedCollectionIds = Array.from(
          new Set(
            incomingRef.collectionIds
              .map((id) => idRemap.get(id) ?? id)
              .filter((id) => colById.has(id)),
          ),
        );
        const normalizedIncoming: ReferenceItem = {
          ...incomingRef,
          collectionIds: remappedCollectionIds,
        };

        const existingMatch = refByNorm.get(normalizedIncoming.normalizedUrl);
        if (existingMatch) {
          if (duplicatePolicy === 'skip') {
            skippedRefs += 1;
            continue;
          }
          if (duplicatePolicy === 'merge') {
            const merged = mergeReferences(existingMatch, normalizedIncoming, nowIso);
            refByNorm.set(merged.normalizedUrl, merged);
            refMap.set(merged.id, merged);
            refsToWrite.push(merged);
            mergedRefs += 1;
            continue;
          }
          // keep-both: ensure unique ID
          const copy: ReferenceItem = {
            ...normalizedIncoming,
            id: refMap.has(normalizedIncoming.id) ? generateId('ref') : normalizedIncoming.id,
          };
          refMap.set(copy.id, copy);
          refsToWrite.push(copy);
          addedRefs += 1;
        } else {
          const itemToAdd: ReferenceItem = {
            ...normalizedIncoming,
            id: refMap.has(normalizedIncoming.id) ? generateId('ref') : normalizedIncoming.id,
          };
          refByNorm.set(itemToAdd.normalizedUrl, itemToAdd);
          refMap.set(itemToAdd.id, itemToAdd);
          refsToWrite.push(itemToAdd);
          addedRefs += 1;
        }
      }

      await putManyRecords(colsToWrite, refsToWrite, dbName);
      setCollections(Array.from(colById.values()));
      setReferences(Array.from(refMap.values()));

      return { addedRefs, mergedRefs, skippedRefs, addedCols };
    },
    [collections, references, dbName],
  );

  const clearLibrary = useCallback(async () => {
    await clearAllLibraryData(dbName);
    setCollections([]);
    setReferences([]);
  }, [dbName]);

  const resetStarterLibrary = useCallback(async () => {
    const starter = await resetToStarterLibraryData(dbName);
    setCollections(starter.collections);
    setReferences(starter.references);
  }, [dbName]);

  return {
    collections,
    references,
    loading,
    error,
    reload,
    saveCollection,
    removeCollection,
    saveReference,
    mergeIntoExisting,
    removeReference,
    importRecords,
    clearLibrary,
    resetStarterLibrary,
  };
}
