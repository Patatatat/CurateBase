import React from 'react';
import { GitMerge, CopyPlus } from 'lucide-react';
import type { Collection, ReferenceDraft, ReferenceItem } from '../types/models';
import { Modal } from './Modal';

interface DuplicateModalProps {
  existing: ReferenceItem;
  incoming: ReferenceDraft;
  collections: Collection[];
  onMerge: () => void;
  onKeepBoth: () => void;
  onCancel: () => void;
}

export const DuplicateModal: React.FC<DuplicateModalProps> = ({
  existing,
  incoming,
  collections,
  onMerge,
  onKeepBoth,
  onCancel,
}) => {
  const collectionName = (id: string) =>
    collections.find((c) => c.id === id)?.name ?? 'Collection';

  return (
    <Modal
      title="Duplicate URL Detected"
      subtitle="A reference with the same normalized URL is already in your library. Choose how to handle it."
      onClose={onCancel}
      maxWidth={680}
      footer={
        <div className="modal-actions-between">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
          <div className="modal-actions-group">
            <button type="button" className="btn btn-secondary" onClick={onKeepBoth}>
              <CopyPlus size={15} />
              Keep Both
            </button>
            <button type="button" className="btn btn-primary" onClick={onMerge}>
              <GitMerge size={15} />
              Merge Into Existing
            </button>
          </div>
        </div>
      }
    >
      <div className="duplicate-grid">
        <div className="duplicate-card">
          <div className="duplicate-card-label">Existing Reference</div>
          <h3 className="duplicate-card-title">{existing.title}</h3>
          <p className="duplicate-card-url">{existing.url}</p>
          {existing.notes && (
            <div className="duplicate-field">
              <strong>Notes:</strong> {existing.notes}
            </div>
          )}
          {existing.tags.length > 0 && (
            <div className="duplicate-field">
              <strong>Tags:</strong> {existing.tags.join(', ')}
            </div>
          )}
          {existing.collectionIds.length > 0 && (
            <div className="duplicate-field">
              <strong>Collections:</strong>{' '}
              {existing.collectionIds.map(collectionName).join(', ')}
            </div>
          )}
        </div>

        <div className="duplicate-card duplicate-card-incoming">
          <div className="duplicate-card-label">New Submission</div>
          <h3 className="duplicate-card-title">{incoming.title || existing.title}</h3>
          <p className="duplicate-card-url">{incoming.url}</p>
          {incoming.notes && (
            <div className="duplicate-field">
              <strong>Notes:</strong> {incoming.notes}
            </div>
          )}
          {incoming.tags && incoming.tags.length > 0 && (
            <div className="duplicate-field">
              <strong>Tags:</strong> {incoming.tags.join(', ')}
            </div>
          )}
          {incoming.collectionIds && incoming.collectionIds.length > 0 && (
            <div className="duplicate-field">
              <strong>Collections:</strong>{' '}
              {incoming.collectionIds.map(collectionName).join(', ')}
            </div>
          )}
        </div>
      </div>
      <p className="duplicate-hint">
        <strong>Merge</strong> combines tags and collections, keeps both distinct notes, and fills
        any empty description or metadata without losing existing data.
      </p>
    </Modal>
  );
};
