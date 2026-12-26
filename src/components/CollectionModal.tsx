import React, { useState } from 'react';
import { COLLECTION_COLORS, type Collection, type CollectionDraft } from '../types/models';
import { Modal } from './Modal';

interface CollectionModalProps {
  initial?: Collection | null;
  existingNames: string[];
  onSave: (draft: CollectionDraft, existingId?: string) => Promise<void>;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({
  initial,
  existingNames,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(initial?.name ?? '');
  const [color, setColor] = useState(initial?.color ?? COLLECTION_COLORS[0]!.value);
  const [description, setDescription] = useState(initial?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Collection name is required.');
      return;
    }
    const conflict = existingNames.some(
      (n) =>
        n.toLowerCase() === trimmed.toLowerCase() &&
        n.toLowerCase() !== (initial?.name ?? '').toLowerCase(),
    );
    if (conflict) {
      setError('A collection with this name already exists.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSave({ name: trimmed, color, description: description.trim() }, initial?.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save collection.');
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={initial ? 'Edit Collection' : 'New Collection'}
      subtitle="Organize related references with a color label. A reference can belong to multiple collections."
      onClose={onClose}
      maxWidth={460}
      footer={
        <div className="modal-actions-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="collection-form"
            className="btn btn-primary"
            disabled={submitting}
          >
            {initial ? 'Save Changes' : 'Create Collection'}
          </button>
        </div>
      }
    >
      <form id="collection-form" className="form-stack" onSubmit={handleSubmit}>
        {error && (
          <div className="form-alert form-alert-danger" role="alert">
            {error}
          </div>
        )}
        <div className="field">
          <label htmlFor="collection-name">Collection name *</label>
          <input
            id="collection-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Programming references"
            maxLength={80}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="collection-desc">Description (optional)</label>
          <input
            id="collection-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short note on what belongs here"
            maxLength={180}
          />
        </div>
        <div className="field">
          <span className="field-label">Color label</span>
          <div className="color-swatches" role="radiogroup" aria-label="Collection color">
            {COLLECTION_COLORS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                role="radio"
                aria-checked={color.toLowerCase() === preset.value.toLowerCase()}
                aria-label={preset.name}
                title={preset.name}
                className={`color-swatch ${
                  color.toLowerCase() === preset.value.toLowerCase() ? 'selected' : ''
                }`}
                style={{ backgroundColor: preset.value }}
                onClick={() => setColor(preset.value)}
              />
            ))}
            <label className="color-custom-wrap" title="Pick a custom color">
              <span className="sr-only">Custom color</span>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="color-custom-input"
                aria-label="Custom collection color"
              />
            </label>
          </div>
        </div>
      </form>
    </Modal>
  );
};
