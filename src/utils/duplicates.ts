import type { ReferenceDraft, ReferenceItem, ReferenceMetadata } from '../types/models';
import { normalizeUrl } from './url';

/**
 * Normalizes a list of tag strings: trims, strips leading '#', drops empties,
 * and deduplicates case-insensitively while preserving the first-seen casing.
 */
export function normalizeTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tag of tags) {
    const cleaned = tag.trim().replace(/^#+/, '').trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

/**
 * Finds an existing reference matching the normalized URL.
 * Optionally excludes a specific reference ID (useful when editing an existing item).
 */
export function findDuplicateReference(
  references: ReferenceItem[],
  candidateUrl: string,
  excludeId?: string,
): ReferenceItem | undefined {
  const target = normalizeUrl(candidateUrl);
  if (!target) return undefined;
  return references.find((item) => item.id !== excludeId && item.normalizedUrl === target);
}

/**
 * Merges incoming reference data into an existing reference without silently losing data:
 * - Preserves existing title/description unless empty, filling missing fields from incoming
 * - Unions tags (case-insensitively deduplicated)
 * - Unions collectionIds
 * - Appends distinct personal notes separated by a blank line
 * - Merges missing optional metadata fields
 * - Updates updatedAt timestamp
 */
export function mergeReferences(
  existing: ReferenceItem,
  incoming: ReferenceDraft,
  nowIso: string = new Date().toISOString(),
): ReferenceItem {
  const existingTitle = existing.title.trim();
  const incomingTitle = (incoming.title ?? '').trim();
  const title = existingTitle || incomingTitle || existing.title;

  const existingDesc = existing.description.trim();
  const incomingDesc = (incoming.description ?? '').trim();
  const description = existingDesc || incomingDesc;

  const existingNotes = existing.notes.trim();
  const incomingNotes = (incoming.notes ?? '').trim();
  let notes = existingNotes;
  if (incomingNotes) {
    if (!existingNotes) {
      notes = incomingNotes;
    } else if (!existingNotes.toLowerCase().includes(incomingNotes.toLowerCase())) {
      notes = `${existingNotes}\n\n${incomingNotes}`;
    }
  }

  const tags = normalizeTags([...existing.tags, ...(incoming.tags ?? [])]);
  const collectionIds = Array.from(
    new Set([...existing.collectionIds, ...(incoming.collectionIds ?? [])]),
  );

  const mergedMeta: ReferenceMetadata = {
    ...(existing.metadata?.author || incoming.metadata?.author
      ? { author: existing.metadata?.author?.trim() || incoming.metadata?.author?.trim() }
      : {}),
    ...(existing.metadata?.siteName || incoming.metadata?.siteName
      ? { siteName: existing.metadata?.siteName?.trim() || incoming.metadata?.siteName?.trim() }
      : {}),
    ...(existing.metadata?.publishedDate || incoming.metadata?.publishedDate
      ? {
          publishedDate:
            existing.metadata?.publishedDate?.trim() || incoming.metadata?.publishedDate?.trim(),
        }
      : {}),
  };

  return {
    ...existing,
    title,
    description,
    notes,
    tags,
    collectionIds,
    sourceType: existing.sourceType || incoming.sourceType || 'website',
    updatedAt: nowIso,
    ...(Object.keys(mergedMeta).length > 0 ? { metadata: mergedMeta } : {}),
  };
}
