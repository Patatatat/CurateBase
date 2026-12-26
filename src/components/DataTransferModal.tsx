import React, { useState } from 'react';
import { AlertTriangle, Download, RotateCcw, ShieldCheck, Trash2, Upload } from 'lucide-react';
import type { Collection, DuplicatePolicy, ReferenceItem } from '../types/models';
import {
  parseAndValidateJsonImport,
  serializeLibrary,
  slugifyFilename,
  triggerFileDownload,
  type JsonImportPreview,
} from '../utils/jsonTransfer';
import { Modal } from './Modal';

interface DataTransferModalProps {
  collections: Collection[];
  references: ReferenceItem[];
  onCommitImport: (
    collections: Collection[],
    references: ReferenceItem[],
    mode: 'merge' | 'replace',
    duplicatePolicy: DuplicatePolicy,
  ) => Promise<{ addedRefs: number; mergedRefs: number; skippedRefs: number; addedCols: number }>;
  onResetStarter: () => Promise<void>;
  onClearAll: () => Promise<void>;
  onNotify: (message: string) => void;
  onClose: () => void;
}

export const DataTransferModal: React.FC<DataTransferModalProps> = ({
  collections,
  references,
  onCommitImport,
  onResetStarter,
  onClearAll,
  onNotify,
  onClose,
}) => {
  const [selectedCollectionExport, setSelectedCollectionExport] = useState<string>(
    collections[0]?.id ?? '',
  );
  const [preview, setPreview] = useState<JsonImportPreview | null>(null);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [duplicatePolicy, setDuplicatePolicy] = useState<DuplicatePolicy>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleExportFull = () => {
    const json = serializeLibrary(collections, references, 'full');
    const dateStamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(`curatebase-backup-${dateStamp}.json`, json, 'application/json');
    onNotify(`Exported ${references.length} references and ${collections.length} collections.`);
  };

  const handleExportCollection = () => {
    const col = collections.find((c) => c.id === selectedCollectionExport);
    if (!col) return;
    const filteredRefs = references.filter((r) => r.collectionIds.includes(col.id));
    const json = serializeLibrary([col], filteredRefs, 'collection');
    triggerFileDownload(
      `curatebase-${slugifyFilename(col.name)}.json`,
      json,
      'application/json',
    );
    onNotify(`Exported collection "${col.name}" (${filteredRefs.length} references).`);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseAndValidateJsonImport(text, references);
    setPreview(parsed);
    setConfirmReplace(false);
  };

  const handleCommitJsonImport = async () => {
    if (!preview || preview.error) return;
    if (importMode === 'replace' && !confirmReplace) return;
    setBusy(true);
    try {
      const result = await onCommitImport(
        preview.collections,
        preview.references,
        importMode,
        duplicatePolicy,
      );
      if (importMode === 'replace') {
        onNotify(
          `Library replaced with ${result.addedRefs} references and ${result.addedCols} collections.`,
        );
      } else {
        onNotify(
          `Import complete: ${result.addedRefs} added, ${result.mergedRefs} merged, ${result.skippedRefs} skipped.`,
        );
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Local Backup & JSON Import / Export"
      subtitle="You own your data. Export portable JSON snapshots or restore a previous backup anytime."
      onClose={onClose}
      maxWidth={680}
      footer={
        <div className="modal-actions-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      }
    >
      <div className="form-stack">
        <div className="privacy-callout">
          <ShieldCheck size={18} />
          <div>
            <strong>100% Local-First Storage</strong>
            <p>
              Currently storing <strong>{references.length}</strong> reference
              {references.length === 1 ? '' : 's'} and <strong>{collections.length}</strong>{' '}
              collection{collections.length === 1 ? '' : 's'} in your browser&rsquo;s IndexedDB. No
              account, server, analytics, or external metadata scraping is used.
            </p>
          </div>
        </div>

        <section className="transfer-card">
          <h3>Export Library (JSON)</h3>
          <div className="transfer-actions">
            <button type="button" className="btn btn-primary" onClick={handleExportFull}>
              <Download size={15} />
              Export Full Backup
            </button>
            {collections.length > 0 && (
              <div className="export-col-group">
                <label htmlFor="export-col-select" className="sr-only">
                  Select collection to export
                </label>
                <select
                  id="export-col-select"
                  value={selectedCollectionExport}
                  onChange={(e) => setSelectedCollectionExport(e.target.value)}
                >
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleExportCollection}
                >
                  Export Collection
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="transfer-card">
          <h3>Import Backup (JSON)</h3>
          <p className="field-hint">
            Supports CurateBase v2 JSON backups and automatically migrates legacy v1 exports.
          </p>
          <div className="transfer-actions">
            <label htmlFor="json-import-input" className="btn btn-secondary">
              <Upload size={15} />
              Choose JSON File
            </label>
            <input
              id="json-import-input"
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleFileImport}
            />
          </div>

          {preview && (
            <div className="json-preview-box">
              {preview.error ? (
                <div className="form-alert form-alert-danger" role="alert">
                  {preview.error}
                </div>
              ) : (
                <>
                  <div className="import-summary-bar">
                    <span className="summary-pill summary-ok">
                      v{preview.sourceVersion}
                      {preview.migratedFromLegacy ? ' (migrated → v2)' : ''}
                    </span>
                    <span>
                      <strong>{preview.collections.length}</strong> collections ·{' '}
                      <strong>{preview.references.length}</strong> references
                    </span>
                    {preview.duplicateRefIds.length > 0 && (
                      <span className="summary-pill summary-warn">
                        <AlertTriangle size={13} /> {preview.duplicateRefIds.length} duplicate
                        {preview.duplicateRefIds.length === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  {(preview.invalidCollections.length > 0 ||
                    preview.invalidReferences.length > 0) && (
                    <div className="form-alert form-alert-warn">
                      Skipped {preview.invalidCollections.length} invalid collection(s) and{' '}
                      {preview.invalidReferences.length} invalid reference(s):
                      <ul className="invalid-list">
                        {preview.invalidReferences.slice(0, 5).map((inv) => (
                          <li key={`ref-${inv.index}`}>
                            <strong>{inv.label}:</strong> {inv.reason}
                          </li>
                        ))}
                        {preview.invalidCollections.slice(0, 5).map((inv) => (
                          <li key={`col-${inv.index}`}>
                            <strong>{inv.label}:</strong> {inv.reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="import-mode-group">
                    <label className="radio-inline">
                      <input
                        type="radio"
                        name="json-import-mode"
                        checked={importMode === 'merge'}
                        onChange={() => setImportMode('merge')}
                      />
                      Merge into existing library (safe default)
                    </label>
                    <label className="radio-inline">
                      <input
                        type="radio"
                        name="json-import-mode"
                        checked={importMode === 'replace'}
                        onChange={() => setImportMode('replace')}
                      />
                      Replace entire existing library
                    </label>
                  </div>

                  {importMode === 'merge' ? (
                    <label className="select-inline">
                      Duplicate URLs:
                      <select
                        value={duplicatePolicy}
                        onChange={(e) => setDuplicatePolicy(e.target.value as DuplicatePolicy)}
                      >
                        <option value="merge">Merge tags, collections, and notes</option>
                        <option value="skip">Skip duplicates</option>
                        <option value="keep-both">Keep both</option>
                      </select>
                    </label>
                  ) : (
                    <label className="checkbox-inline danger-text">
                      <input
                        type="checkbox"
                        checked={confirmReplace}
                        onChange={(e) => setConfirmReplace(e.target.checked)}
                      />
                      I understand this replaces all {references.length} current local references.
                    </label>
                  )}

                  <div className="modal-actions-end">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setPreview(null)}
                    >
                      Clear preview
                    </button>
                    <button
                      type="button"
                      className={importMode === 'replace' ? 'btn btn-danger btn-sm' : 'btn btn-primary btn-sm'}
                      disabled={busy || (importMode === 'replace' && !confirmReplace)}
                      onClick={handleCommitJsonImport}
                    >
                      {importMode === 'replace' ? 'Replace Library' : 'Merge Into Library'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        <section className="transfer-card transfer-card-danger">
          <h3>Library Maintenance</h3>
          <div className="transfer-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await onResetStarter();
                onNotify('Library reset to synthetic starter collections.');
                onClose();
              }}
            >
              <RotateCcw size={14} />
              Restore Starter Demo Data
            </button>
            {!confirmClear ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} />
                Clear All Local Data
              </button>
            ) : (
              <div className="inline-confirm">
                <span>Clear everything?</span>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={async () => {
                    await onClearAll();
                    onNotify('All local library data cleared.');
                    onClose();
                  }}
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
};
