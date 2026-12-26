import type { Collection, ReferenceItem } from '../types/models';
import {
  createExportEnvelope,
  migrateLibraryPayload,
  type InvalidEntry,
} from '../storage/migrations';

export interface JsonImportPreview {
  sourceVersion: number;
  migratedFromLegacy: boolean;
  collections: Collection[];
  references: ReferenceItem[];
  duplicateRefIds: string[];
  invalidCollections: InvalidEntry[];
  invalidReferences: InvalidEntry[];
  error?: string;
}

/**
 * Serializes collections and references into a pretty-printed CurateBase v2 JSON backup.
 */
export function serializeLibrary(
  collections: Collection[],
  references: ReferenceItem[],
  scope: 'full' | 'collection' = 'full',
  nowIso: string = new Date().toISOString(),
): string {
  const envelope = createExportEnvelope(collections, references, scope, nowIso);
  return JSON.stringify(envelope, null, 2);
}

/**
 * Triggers a browser download of text content as a file using a temporary Blob URL.
 */
export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Parses, migrates (v1 -> v2), validates, and previews a JSON library backup
 * without modifying any existing local data.
 */
export function parseAndValidateJsonImport(
  rawText: string,
  existingReferences: ReferenceItem[],
  nowIso: string = new Date().toISOString(),
): JsonImportPreview {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      sourceVersion: 0,
      migratedFromLegacy: false,
      collections: [],
      references: [],
      duplicateRefIds: [],
      invalidCollections: [],
      invalidReferences: [],
      error: `Invalid JSON syntax: ${err instanceof Error ? err.message : 'Unable to parse file.'}`,
    };
  }

  try {
    const migrated = migrateLibraryPayload(parsed, nowIso);
    const existingNorms = new Set(existingReferences.map((r) => r.normalizedUrl));
    const duplicateRefIds = migrated.references
      .filter((r) => existingNorms.has(r.normalizedUrl))
      .map((r) => r.id);

    return {
      sourceVersion: migrated.sourceVersion,
      migratedFromLegacy: migrated.migratedFromLegacy,
      collections: migrated.collections,
      references: migrated.references,
      duplicateRefIds,
      invalidCollections: migrated.invalidCollections,
      invalidReferences: migrated.invalidReferences,
    };
  } catch (err) {
    return {
      sourceVersion: 0,
      migratedFromLegacy: false,
      collections: [],
      references: [],
      duplicateRefIds: [],
      invalidCollections: [],
      invalidReferences: [],
      error: err instanceof Error ? err.message : 'Unable to validate library JSON.',
    };
  }
}

export function slugifyFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'collection'
  );
}
