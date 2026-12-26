import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileUp } from 'lucide-react';
import {
  COLLECTION_COLORS,
  type Collection,
  type DuplicatePolicy,
  type ReferenceItem,
} from '../types/models';
import { parseBookmarkHtml, type BookmarkParsePreview } from '../utils/bookmarkImport';
import { Modal } from './Modal';

interface ImportBookmarksModalProps {
  existingReferences: ReferenceItem[];
  existingCollections: Collection[];
  onCommitImport: (
    collections: Collection[],
    references: ReferenceItem[],
    duplicatePolicy: DuplicatePolicy,
  ) => Promise<{ addedRefs: number; mergedRefs: number; skippedRefs: number; addedCols: number }>;
  onClose: () => void;
}

export const ImportBookmarksModal: React.FC<ImportBookmarksModalProps> = ({
  existingReferences,
  existingCollections,
  onCommitImport,
  onClose,
}) => {
  const [rawHtml, setRawHtml] = useState('');
  const [preview, setPreview] = useState<BookmarkParsePreview | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [createFolders, setCreateFolders] = useState(true);
  const [duplicatePolicy, setDuplicatePolicy] = useState<DuplicatePolicy>('skip');
  const [showInvalid, setShowInvalid] = useState(false);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runParse = (html: string) => {
    setError(null);
    if (!html.trim()) {
      setError('Upload a bookmark HTML file or paste HTML content first.');
      return;
    }
    const parsed = parseBookmarkHtml(html, existingReferences);
    setPreview(parsed);
    setSelectedIds(new Set(parsed.entries.filter((e) => e.selected).map((e) => e.tempId)));
    setShowInvalid(parsed.invalidEntries.length > 0);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setRawHtml(text);
      runParse(text);
    } catch {
      setError('Unable to read the selected HTML file.');
    }
  };

  const toggleItem = (tempId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(tempId)) next.delete(tempId);
      else next.add(tempId);
      return next;
    });
  };

  const selectedCount = useMemo(() => selectedIds.size, [selectedIds]);

  const handleCommit = async () => {
    if (!preview || selectedCount === 0) return;
    setImporting(true);
    setError(null);
    try {
      const chosen = preview.entries.filter((e) => selectedIds.has(e.tempId));
      const nowIso = new Date().toISOString();
      const colByName = new Map<string, Collection>(
        existingCollections.map((c) => [c.name.trim().toLowerCase(), c]),
      );
      const newCollections: Collection[] = [];
      let colorIdx = existingCollections.length;

      const getOrCreateFolderId = (folderName: string | null): string[] => {
        if (!createFolders || !folderName) return [];
        const key = folderName.trim().toLowerCase();
        const found = colByName.get(key);
        if (found) return [found.id];
        const created: Collection = {
          id: `col_imp_${Date.now()}_${colorIdx}`,
          name: folderName.trim(),
          color: COLLECTION_COLORS[colorIdx % COLLECTION_COLORS.length]!.value,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        colorIdx += 1;
        colByName.set(key, created);
        newCollections.push(created);
        return [created.id];
      };

      const refsToImport: ReferenceItem[] = chosen.map((entry, idx) => ({
        id: `ref_imp_${Date.now()}_${idx}`,
        url: entry.url,
        normalizedUrl: entry.normalizedUrl,
        title: entry.title,
        description: entry.description,
        sourceType: 'website',
        notes: '',
        tags: entry.tags,
        collectionIds: getOrCreateFolderId(entry.folderName),
        createdAt: entry.addedAtIso,
        updatedAt: nowIso,
      }));

      await onCommitImport(newCollections, refsToImport, duplicatePolicy);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
      setImporting(false);
    }
  };

  return (
    <Modal
      title="Import Browser Bookmarks (HTML)"
      subtitle="Preview Netscape bookmark HTML files before importing. Existing library items are never overwritten silently."
      onClose={onClose}
      maxWidth={760}
      footer={
        <div className="modal-actions-between">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          {preview ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={importing || selectedCount === 0}
              onClick={handleCommit}
            >
              Import {selectedCount} Selected Bookmark{selectedCount === 1 ? '' : 's'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={!rawHtml.trim()}
              onClick={() => runParse(rawHtml)}
            >
              Preview Import
            </button>
          )}
        </div>
      }
    >
      <div className="form-stack">
        {error && (
          <div className="form-alert form-alert-danger" role="alert">
            {error}
          </div>
        )}

        {!preview ? (
          <>
            <div className="upload-drop">
              <FileUp size={24} aria-hidden="true" />
              <label htmlFor="bookmark-file-input" className="btn btn-secondary btn-sm">
                Choose Bookmark HTML File
              </label>
              <input
                id="bookmark-file-input"
                type="file"
                accept=".html,.htm,text/html"
                className="sr-only"
                onChange={handleFileChange}
              />
              <span className="field-hint">
                Works with Chrome, Firefox, Edge, Safari, and Brave bookmark exports. Processed 100%
                locally in your browser.
              </span>
            </div>

            <div className="field">
              <label htmlFor="bookmark-html-paste">Or paste bookmark HTML</label>
              <textarea
                id="bookmark-html-paste"
                rows={6}
                value={rawHtml}
                onChange={(e) => setRawHtml(e.target.value)}
                placeholder={'<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<DL><DT><A HREF="https://example.com">Example</A></DL>'}
              />
            </div>
          </>
        ) : (
          <>
            <div className="import-summary-bar">
              <span className="summary-pill summary-ok">
                <CheckCircle2 size={14} /> {preview.entries.length} valid found
              </span>
              {preview.duplicateCount > 0 && (
                <span className="summary-pill summary-warn">
                  <AlertTriangle size={14} /> {preview.duplicateCount} duplicate
                  {preview.duplicateCount === 1 ? '' : 's'}
                </span>
              )}
              {preview.invalidEntries.length > 0 && (
                <span className="summary-pill summary-err">
                  {preview.invalidEntries.length} invalid skipped
                </span>
              )}
              <button
                type="button"
                className="btn-link"
                onClick={() => {
                  setPreview(null);
                  setSelectedIds(new Set());
                }}
              >
                Choose different file
              </button>
            </div>

            <div className="import-options-row">
              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={createFolders}
                  onChange={(e) => setCreateFolders(e.target.checked)}
                />
                Map bookmark folders ({preview.folderNames.length}) to collections
              </label>
              <label className="select-inline">
                Duplicates:
                <select
                  value={duplicatePolicy}
                  onChange={(e) => setDuplicatePolicy(e.target.value as DuplicatePolicy)}
                >
                  <option value="skip">Skip duplicates</option>
                  <option value="merge">Merge tags/collections into existing</option>
                  <option value="keep-both">Keep both</option>
                </select>
              </label>
            </div>

            <div className="import-select-bar">
              <span>
                {selectedCount} of {preview.entries.length} selected
              </span>
              <div className="import-select-links">
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setSelectedIds(new Set(preview.entries.map((e) => e.tempId)))}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() =>
                    setSelectedIds(
                      new Set(
                        preview.entries
                          .filter((e) => !e.duplicateOfId && !e.duplicateWithinFile)
                          .map((e) => e.tempId),
                      ),
                    )
                  }
                >
                  Select non-duplicates
                </button>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => setSelectedIds(new Set())}
                >
                  Select none
                </button>
              </div>
            </div>

            <div className="import-preview-list" role="group" aria-label="Bookmarks to import">
              {preview.entries.length === 0 ? (
                <p className="field-hint">No valid http/https bookmarks found in this HTML.</p>
              ) : (
                preview.entries.map((entry) => {
                  const isDup = Boolean(entry.duplicateOfId) || entry.duplicateWithinFile;
                  return (
                    <label key={entry.tempId} className="import-preview-row">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(entry.tempId)}
                        onChange={() => toggleItem(entry.tempId)}
                      />
                      <div className="import-preview-info">
                        <div className="import-preview-title">
                          {entry.title}
                          {entry.duplicateOfId && (
                            <span className="mini-badge badge-warn">In library</span>
                          )}
                          {entry.duplicateWithinFile && !entry.duplicateOfId && (
                            <span className="mini-badge badge-warn">Duplicate in file</span>
                          )}
                          {!isDup && entry.folderName && (
                            <span className="mini-badge badge-info">{entry.folderName}</span>
                          )}
                        </div>
                        <div className="import-preview-url">{entry.url}</div>
                        {entry.description && (
                          <div className="import-preview-desc">{entry.description}</div>
                        )}
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            {preview.invalidEntries.length > 0 && (
              <div className="invalid-report">
                <button
                  type="button"
                  className="btn-link"
                  aria-expanded={showInvalid}
                  onClick={() => setShowInvalid((v) => !v)}
                >
                  {showInvalid ? 'Hide' : 'Show'} {preview.invalidEntries.length} invalid or
                  unsupported entries
                </button>
                {showInvalid && (
                  <ul className="invalid-list">
                    {preview.invalidEntries.map((inv, idx) => (
                      <li key={`${inv.rawUrl}-${idx}`}>
                        <strong>{inv.lineLabel}:</strong> {inv.reason}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
};
