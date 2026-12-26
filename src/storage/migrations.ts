import type {
  Collection,
  LibraryExportV2,
  ReferenceItem,
  ReferenceMetadata,
  SourceType,
} from '../types/models';
import { COLLECTION_COLORS } from '../types/models';
import { normalizeTags } from '../utils/duplicates';
import { deriveFallbackTitle, normalizeUrl, validateAndFormatUrl } from '../utils/url';

export const CURRENT_SCHEMA_VERSION = 2;

const VALID_SOURCE_TYPES = new Set<SourceType>([
  'article',
  'documentation',
  'video',
  'repository',
  'tool',
  'website',
  'paper',
  'idea',
]);

export interface InvalidEntry {
  index: number;
  label: string;
  reason: string;
}

export interface MigrationResult {
  sourceVersion: number;
  migratedFromLegacy: boolean;
  collections: Collection[];
  references: ReferenceItem[];
  invalidCollections: InvalidEntry[];
  invalidReferences: InvalidEntry[];
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function normalizeIsoDate(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return fallback;
  return new Date(parsed).toISOString();
}

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeSourceType(value: unknown): SourceType {
  if (typeof value === 'string') {
    const lower = value.toLowerCase() as SourceType;
    if (VALID_SOURCE_TYPES.has(lower)) return lower;
  }
  return 'website';
}

function sanitizeColor(value: unknown, index: number): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toLowerCase();
  }
  const palette = COLLECTION_COLORS[index % COLLECTION_COLORS.length];
  return palette ? palette.value : '#2f6f9f';
}

function sanitizeMetadata(value: unknown): ReferenceMetadata | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const raw = value as Record<string, unknown>;
  const author = asNonEmptyString(raw.author);
  const siteName = asNonEmptyString(raw.siteName);
  const publishedDate = asNonEmptyString(raw.publishedDate);
  if (!author && !siteName && !publishedDate) return undefined;
  return {
    ...(author ? { author } : {}),
    ...(siteName ? { siteName } : {}),
    ...(publishedDate ? { publishedDate } : {}),
  };
}

/**
 * Migrates raw v1 or v2 library payloads into the validated v2 schema.
 * Handles legacy v1 fields such as:
 * - singular `collectionId` -> `collectionIds: string[]`
 * - missing `normalizedUrl` -> computed via `normalizeUrl`
 * - missing `description` / `notes` / `tags` / `metadata`
 * - `createdAt` / `updatedAt` fallbacks
 *
 * Invalid or unsafe records are never thrown silently; they are returned
 * in `invalidCollections` and `invalidReferences` with descriptive reasons.
 */
export function migrateLibraryPayload(
  rawPayload: unknown,
  nowIso: string = new Date().toISOString(),
): MigrationResult {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    throw new Error('Library data must be a JSON object.');
  }

  const record = rawPayload as Record<string, unknown>;
  const detectedVersion =
    typeof record.schemaVersion === 'number'
      ? record.schemaVersion
      : typeof record.version === 'number'
        ? record.version
        : 1;

  if (detectedVersion > CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Unsupported library schema version (${detectedVersion}). This version of CurateBase supports up to v${CURRENT_SCHEMA_VERSION}.`,
    );
  }

  const rawCollections = Array.isArray(record.collections) ? record.collections : [];
  const rawReferences = Array.isArray(record.references)
    ? record.references
    : Array.isArray(record.items)
      ? record.items
      : [];

  if (!Array.isArray(record.collections) && !Array.isArray(record.references) && !Array.isArray(record.items)) {
    throw new Error('JSON file does not contain "collections" or "references" arrays.');
  }

  const invalidCollections: InvalidEntry[] = [];
  const collections: Collection[] = [];
  const seenCollectionIds = new Set<string>();

  rawCollections.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      invalidCollections.push({
        index,
        label: `Collection #${index + 1}`,
        reason: 'Record is not an object.',
      });
      return;
    }
    const obj = entry as Record<string, unknown>;
    const name = asNonEmptyString(obj.name);
    if (!name) {
      invalidCollections.push({
        index,
        label: `Collection #${index + 1}`,
        reason: 'Collection name is missing or empty.',
      });
      return;
    }

    const rawId = asNonEmptyString(obj.id);
    const id = rawId && !seenCollectionIds.has(rawId) ? rawId : generateId('col');
    seenCollectionIds.add(id);

    const createdAt = normalizeIsoDate(obj.createdAt, nowIso);
    const updatedAt = normalizeIsoDate(obj.updatedAt, createdAt);
    const description = asNonEmptyString(obj.description);

    collections.push({
      id,
      name,
      color: sanitizeColor(obj.color, index),
      ...(description ? { description } : {}),
      createdAt,
      updatedAt,
    });
  });

  const invalidReferences: InvalidEntry[] = [];
  const references: ReferenceItem[] = [];
  const seenRefIds = new Set<string>();

  rawReferences.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object') {
      invalidReferences.push({
        index,
        label: `Reference #${index + 1}`,
        reason: 'Record is not an object.',
      });
      return;
    }

    const obj = entry as Record<string, unknown>;
    const rawUrl = asNonEmptyString(obj.url);
    const titlePreview = asNonEmptyString(obj.title) ?? rawUrl ?? `Reference #${index + 1}`;

    if (!rawUrl) {
      invalidReferences.push({
        index,
        label: titlePreview,
        reason: 'Missing URL.',
      });
      return;
    }

    const urlResult = validateAndFormatUrl(rawUrl);
    if (!urlResult.valid) {
      invalidReferences.push({
        index,
        label: titlePreview,
        reason: urlResult.error ?? 'Invalid URL.',
      });
      return;
    }

    const rawId = asNonEmptyString(obj.id);
    const id = rawId && !seenRefIds.has(rawId) ? rawId : generateId('ref');
    seenRefIds.add(id);

    // Support both v2 `collectionIds` array and v1 singular `collectionId`
    let collectionIds: string[] = [];
    if (Array.isArray(obj.collectionIds)) {
      collectionIds = Array.from(
        new Set(
          obj.collectionIds
            .map((v) => asNonEmptyString(v))
            .filter((v): v is string => Boolean(v)),
        ),
      );
    } else if (typeof obj.collectionId === 'string' && obj.collectionId.trim()) {
      collectionIds = [obj.collectionId.trim()];
    }

    const tags = Array.isArray(obj.tags)
      ? normalizeTags(obj.tags.filter((t): t is string => typeof t === 'string'))
      : [];

    const createdAt = normalizeIsoDate(obj.createdAt, nowIso);
    const updatedAt = normalizeIsoDate(obj.updatedAt, createdAt);
    const title = asNonEmptyString(obj.title) ?? deriveFallbackTitle(urlResult.formattedUrl);
    const description = typeof obj.description === 'string' ? obj.description.trim() : '';
    const notes = typeof obj.notes === 'string' ? obj.notes.trim() : '';
    const metadata = sanitizeMetadata(obj.metadata);

    references.push({
      id,
      url: urlResult.formattedUrl,
      normalizedUrl: normalizeUrl(urlResult.formattedUrl),
      title,
      description,
      sourceType: sanitizeSourceType(obj.sourceType),
      notes,
      tags,
      collectionIds,
      createdAt,
      updatedAt,
      ...(metadata ? { metadata } : {}),
    });
  });

  return {
    sourceVersion: detectedVersion,
    migratedFromLegacy: detectedVersion < CURRENT_SCHEMA_VERSION,
    collections,
    references,
    invalidCollections,
    invalidReferences,
  };
}

/**
 * Normalizes an individual legacy v1 reference record stored in IndexedDB during
 * an in-place database version upgrade (v1 -> v2).
 */
export function upgradeIndexedDbReferenceV1ToV2(
  raw: Record<string, unknown>,
  nowIso: string = new Date().toISOString(),
): ReferenceItem | null {
  const rawUrl = asNonEmptyString(raw.url);
  if (!rawUrl) return null;
  const validated = validateAndFormatUrl(rawUrl);
  if (!validated.valid) return null;

  const id = asNonEmptyString(raw.id) ?? generateId('ref');
  let collectionIds: string[] = [];
  if (Array.isArray(raw.collectionIds)) {
    collectionIds = Array.from(
      new Set(
        raw.collectionIds
          .map((v) => asNonEmptyString(v))
          .filter((v): v is string => Boolean(v)),
      ),
    );
  } else if (typeof raw.collectionId === 'string' && raw.collectionId.trim()) {
    collectionIds = [raw.collectionId.trim()];
  }

  const createdAt = normalizeIsoDate(raw.createdAt, nowIso);
  const updatedAt = normalizeIsoDate(raw.updatedAt, createdAt);

  return {
    id,
    url: validated.formattedUrl,
    normalizedUrl: normalizeUrl(validated.formattedUrl),
    title: asNonEmptyString(raw.title) ?? deriveFallbackTitle(validated.formattedUrl),
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    sourceType: sanitizeSourceType(raw.sourceType),
    notes: typeof raw.notes === 'string' ? raw.notes.trim() : '',
    tags: Array.isArray(raw.tags)
      ? normalizeTags(raw.tags.filter((t): t is string => typeof t === 'string'))
      : [],
    collectionIds,
    createdAt,
    updatedAt,
    ...(sanitizeMetadata(raw.metadata) ? { metadata: sanitizeMetadata(raw.metadata) } : {}),
  };
}

export function createExportEnvelope(
  collections: Collection[],
  references: ReferenceItem[],
  scope: 'full' | 'collection' = 'full',
  nowIso: string = new Date().toISOString(),
): LibraryExportV2 {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: nowIso,
    app: 'CurateBase',
    scope,
    collections,
    references,
  };
}
