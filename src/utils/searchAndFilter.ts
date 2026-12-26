import type { Collection, FilterState, ReferenceItem } from '../types/models';

export interface TagCount {
  tag: string;
  count: number;
}

/**
 * Computes all unique tags across the library (case-insensitive grouping,
 * preserving first-seen display casing) sorted by count descending then alphabetically.
 */
export function computeTagCounts(references: ReferenceItem[]): TagCount[] {
  const map = new Map<string, { tag: string; count: number }>();
  for (const item of references) {
    const seenInItem = new Set<string>();
    for (const rawTag of item.tags) {
      const key = rawTag.trim().toLowerCase();
      if (!key || seenInItem.has(key)) continue;
      seenInItem.add(key);
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, { tag: rawTag.trim(), count: 1 });
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.tag.localeCompare(b.tag, undefined, { sensitivity: 'base' });
  });
}

function buildSearchableText(item: ReferenceItem, collectionMap: Map<string, Collection>): string {
  const collectionNames = item.collectionIds
    .map((id) => collectionMap.get(id)?.name ?? '')
    .join(' ');
  return [
    item.title,
    item.url,
    item.description,
    item.notes,
    item.sourceType,
    item.tags.join(' '),
    collectionNames,
    item.metadata?.author ?? '',
    item.metadata?.siteName ?? '',
    item.metadata?.publishedDate ?? '',
  ]
    .join(' ')
    .toLowerCase();
}

function matchesDateFilter(
  createdAtIso: string,
  preset: FilterState['datePreset'],
  dateFrom: string,
  dateTo: string,
  nowMs: number,
): boolean {
  if (preset === 'all') return true;
  const createdMs = Date.parse(createdAtIso);
  if (Number.isNaN(createdMs)) return false;

  const dayMs = 24 * 60 * 60 * 1000;
  if (preset === 'today') {
    const nowDate = new Date(nowMs);
    const startOfDay = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate(),
    ).getTime();
    return createdMs >= startOfDay;
  }
  if (preset === '7d') return createdMs >= nowMs - 7 * dayMs;
  if (preset === '30d') return createdMs >= nowMs - 30 * dayMs;
  if (preset === '90d') return createdMs >= nowMs - 90 * dayMs;

  if (preset === 'custom') {
    if (dateFrom) {
      const fromMs = Date.parse(`${dateFrom}T00:00:00.000Z`);
      if (!Number.isNaN(fromMs) && createdMs < fromMs) return false;
    }
    if (dateTo) {
      const toMs = Date.parse(`${dateTo}T23:59:59.999Z`);
      if (!Number.isNaN(toMs) && createdMs > toMs) return false;
    }
    return true;
  }

  return true;
}

/**
 * Filters and sorts references using full-text multi-term matching across titles,
 * URLs, descriptions, notes, tags, collection names, and optional metadata.
 */
export function filterAndSortReferences(
  references: ReferenceItem[],
  collections: Collection[],
  filters: FilterState,
  nowMs: number = Date.now(),
): ReferenceItem[] {
  const collectionMap = new Map<string, Collection>(collections.map((c) => [c.id, c]));
  const queryTerms = filters.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const requiredTags = filters.selectedTags.map((t) => t.trim().toLowerCase()).filter(Boolean);

  const filtered = references.filter((item) => {
    // Collection filter
    if (filters.collectionFilter.kind === 'uncategorized') {
      const validAssigned = item.collectionIds.some((id) => collectionMap.has(id));
      if (validAssigned) return false;
    } else if (filters.collectionFilter.kind === 'collection') {
      if (!item.collectionIds.includes(filters.collectionFilter.id)) return false;
    }

    // Source type filter
    if (filters.sourceType !== 'all' && item.sourceType !== filters.sourceType) {
      return false;
    }

    // Tags filter (AND matching across selected tags)
    if (requiredTags.length > 0) {
      const itemTagSet = new Set(item.tags.map((t) => t.trim().toLowerCase()));
      for (const reqTag of requiredTags) {
        if (!itemTagSet.has(reqTag)) return false;
      }
    }

    // Date filter
    if (
      !matchesDateFilter(
        item.createdAt,
        filters.datePreset,
        filters.dateFrom,
        filters.dateTo,
        nowMs,
      )
    ) {
      return false;
    }

    // Full-text query (all whitespace-separated terms must match somewhere)
    if (queryTerms.length > 0) {
      const haystack = buildSearchableText(item, collectionMap);
      for (const term of queryTerms) {
        if (!haystack.includes(term)) return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'newest':
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      case 'oldest':
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);
      case 'updated':
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      case 'title-asc':
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      case 'title-desc':
        return b.title.localeCompare(a.title, undefined, { sensitivity: 'base' });
      case 'source-type': {
        const typeCmp = a.sourceType.localeCompare(b.sourceType, undefined, {
          sensitivity: 'base',
        });
        if (typeCmp !== 0) return typeCmp;
        return a.title.localeCompare(b.title, undefined, { sensitivity: 'base' });
      }
      default:
        return 0;
    }
  });

  return sorted;
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    Boolean(filters.query.trim()) ||
    filters.collectionFilter.kind !== 'all' ||
    filters.selectedTags.length > 0 ||
    filters.sourceType !== 'all' ||
    filters.datePreset !== 'all' ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo)
  );
}
