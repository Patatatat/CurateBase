import type { ReferenceItem } from '../types/models';
import { normalizeTags } from './duplicates';
import { deriveFallbackTitle, normalizeUrl, validateAndFormatUrl } from './url';

export interface BookmarkImportEntry {
  tempId: string;
  url: string;
  normalizedUrl: string;
  title: string;
  description: string;
  tags: string[];
  folderName: string | null;
  addedAtIso: string;
  duplicateOfId: string | null;
  duplicateWithinFile: boolean;
  selected: boolean;
}

export interface BookmarkInvalidEntry {
  lineLabel: string;
  rawUrl: string;
  reason: string;
}

export interface BookmarkParsePreview {
  entries: BookmarkImportEntry[];
  invalidEntries: BookmarkInvalidEntry[];
  folderNames: string[];
  duplicateCount: number;
}

function parseAddDate(raw: string | null, fallbackIso: string): string {
  if (!raw) return fallbackIso;
  const numeric = Number(raw.trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return fallbackIso;
  // Netscape bookmark HTML stores Unix seconds (or occasionally milliseconds)
  const ms = numeric > 1e12 ? numeric : numeric * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) return fallbackIso;
  return date.toISOString();
}

const SKIPPED_ROOT_FOLDERS = new Set([
  'bookmarks',
  'bookmarks bar',
  'bookmarks toolbar',
  'bookmarks menu',
  'other bookmarks',
  'favorites bar',
  'favorites',
  'mobile bookmarks',
  'speed dials',
]);

/**
 * Safely parses a Netscape Bookmark HTML file using DOMParser (never inserts
 * untrusted HTML into the live document). Extracts links, folders, tags,
 * ADD_DATE timestamps, and <DD> descriptions, detects duplicates against the
 * existing library AND within the file itself, and reports invalid URLs.
 */
export function parseBookmarkHtml(
  htmlText: string,
  existingReferences: ReferenceItem[],
  nowIso: string = new Date().toISOString(),
): BookmarkParsePreview {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlText, 'text/html');

  const existingByNorm = new Map<string, ReferenceItem>();
  for (const item of existingReferences) {
    existingByNorm.set(item.normalizedUrl, item);
  }

  const seenInFile = new Set<string>();
  const entries: BookmarkImportEntry[] = [];
  const invalidEntries: BookmarkInvalidEntry[] = [];
  const folderSet = new Set<string>();
  let counter = 0;

  function findNextDescription(dtElement: Element): string {
    let sibling = dtElement.nextElementSibling;
    while (sibling) {
      const tag = sibling.tagName.toUpperCase();
      if (tag === 'DD') {
        return sibling.textContent?.trim() ?? '';
      }
      if (tag === 'DT' || tag === 'DL') break;
      sibling = sibling.nextElementSibling;
    }
    return '';
  }

  function walkList(dlElement: Element, folderPath: string[]): void {
    const children = Array.from(dlElement.children);
    for (let i = 0; i < children.length; i += 1) {
      const node = children[i];
      if (!node) continue;
      const tagName = node.tagName.toUpperCase();

      if (tagName === 'DT') {
        const directHeading = Array.from(node.children).find(
          (c) => c.tagName.toUpperCase() === 'H3',
        );
        const directLink = Array.from(node.children).find((c) => c.tagName.toUpperCase() === 'A');
        const directNestedDl = Array.from(node.children).find(
          (c) => c.tagName.toUpperCase() === 'DL',
        );

        if (directHeading) {
          const rawFolder = directHeading.textContent?.trim() ?? '';
          const nextPath =
            rawFolder &&
            !(folderPath.length === 0 && SKIPPED_ROOT_FOLDERS.has(rawFolder.toLowerCase()))
              ? [...folderPath, rawFolder]
              : folderPath;

          // Check if the nested <DL> is inside <DT> or immediately after as a sibling
          if (directNestedDl) {
            walkList(directNestedDl, nextPath);
          } else {
            const nextSibling = children[i + 1];
            if (nextSibling && nextSibling.tagName.toUpperCase() === 'DL') {
              walkList(nextSibling, nextPath);
              i += 1;
            }
          }
          continue;
        }

        if (directLink) {
          counter += 1;
          const rawHref = directLink.getAttribute('href') ?? '';
          const rawTitle = directLink.textContent?.trim() ?? '';
          const label = rawTitle || rawHref || `Bookmark #${counter}`;

          const validation = validateAndFormatUrl(rawHref);
          if (!validation.valid) {
            invalidEntries.push({
              lineLabel: label,
              rawUrl: rawHref,
              reason: validation.error ?? 'Invalid or unsupported URL.',
            });
            continue;
          }

          const normalized = normalizeUrl(validation.formattedUrl);
          const existingMatch = existingByNorm.get(normalized) ?? null;
          const duplicateWithinFile = seenInFile.has(normalized);
          seenInFile.add(normalized);

          const rawTags = directLink.getAttribute('tags') ?? '';
          const tags = rawTags
            ? normalizeTags(rawTags.split(/[,;]+/).map((t) => t.trim()))
            : [];
          const description = findNextDescription(node);
          const addedAtIso = parseAddDate(directLink.getAttribute('add_date'), nowIso);
          const folderName = folderPath.length > 0 ? folderPath[folderPath.length - 1] ?? null : null;
          if (folderName) folderSet.add(folderName);

          const isDuplicate = Boolean(existingMatch) || duplicateWithinFile;
          entries.push({
            tempId: `bm_${counter}`,
            url: validation.formattedUrl,
            normalizedUrl: normalized,
            title: rawTitle || deriveFallbackTitle(validation.formattedUrl),
            description,
            tags,
            folderName,
            addedAtIso,
            duplicateOfId: existingMatch?.id ?? null,
            duplicateWithinFile,
            selected: !isDuplicate,
          });
        }
      } else if (tagName === 'DL') {
        walkList(node, folderPath);
      }
    }
  }

  const rootDls = Array.from(doc.body.children).filter((el) => el.tagName.toUpperCase() === 'DL');
  if (rootDls.length > 0) {
    for (const dl of rootDls) {
      walkList(dl, []);
    }
  } else {
    // Fallback for malformed HTML bookmark fragments without a root <DL> wrapper
    const fallbackLinks = Array.from(doc.querySelectorAll('a[href]'));
    for (const link of fallbackLinks) {
      counter += 1;
      const rawHref = link.getAttribute('href') ?? '';
      const rawTitle = link.textContent?.trim() ?? '';
      const label = rawTitle || rawHref || `Bookmark #${counter}`;
      const validation = validateAndFormatUrl(rawHref);
      if (!validation.valid) {
        invalidEntries.push({
          lineLabel: label,
          rawUrl: rawHref,
          reason: validation.error ?? 'Invalid or unsupported URL.',
        });
        continue;
      }
      const normalized = normalizeUrl(validation.formattedUrl);
      const existingMatch = existingByNorm.get(normalized) ?? null;
      const duplicateWithinFile = seenInFile.has(normalized);
      seenInFile.add(normalized);
      const isDuplicate = Boolean(existingMatch) || duplicateWithinFile;
      entries.push({
        tempId: `bm_${counter}`,
        url: validation.formattedUrl,
        normalizedUrl: normalized,
        title: rawTitle || deriveFallbackTitle(validation.formattedUrl),
        description: '',
        tags: [],
        folderName: null,
        addedAtIso: parseAddDate(link.getAttribute('add_date'), nowIso),
        duplicateOfId: existingMatch?.id ?? null,
        duplicateWithinFile,
        selected: !isDuplicate,
      });
    }
  }

  const duplicateCount = entries.filter(
    (entry) => entry.duplicateOfId !== null || entry.duplicateWithinFile,
  ).length;

  return {
    entries,
    invalidEntries,
    folderNames: Array.from(folderSet).sort((a, b) => a.localeCompare(b)),
    duplicateCount,
  };
}
