import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import {
  SOURCE_TYPES,
  type Collection,
  type ReferenceDraft,
  type ReferenceItem,
  type SourceType,
} from '../types/models';
import { normalizeTags } from '../utils/duplicates';
import { validateAndFormatUrl } from '../utils/url';
import { Modal } from './Modal';

interface ReferenceModalProps {
  mode: 'create' | 'edit';
  initialDraft?: ReferenceDraft;
  editingItem?: ReferenceItem | null;
  collections: Collection[];
  existingTags: string[];
  onSave: (draft: ReferenceDraft, existingId?: string) => Promise<boolean>;
  onClose: () => void;
}

export const ReferenceModal: React.FC<ReferenceModalProps> = ({
  mode,
  initialDraft,
  editingItem,
  collections,
  existingTags,
  onSave,
  onClose,
}) => {
  const [url, setUrl] = useState(editingItem?.url ?? initialDraft?.url ?? '');
  const [title, setTitle] = useState(editingItem?.title ?? initialDraft?.title ?? '');
  const [description, setDescription] = useState(
    editingItem?.description ?? initialDraft?.description ?? '',
  );
  const [sourceType, setSourceType] = useState<SourceType>(
    editingItem?.sourceType ?? initialDraft?.sourceType ?? 'article',
  );
  const [notes, setNotes] = useState(editingItem?.notes ?? initialDraft?.notes ?? '');
  const [tags, setTags] = useState<string[]>(editingItem?.tags ?? initialDraft?.tags ?? []);
  const [tagInput, setTagInput] = useState('');
  const [collectionIds, setCollectionIds] = useState<string[]>(
    editingItem?.collectionIds ?? initialDraft?.collectionIds ?? [],
  );
  const [author, setAuthor] = useState(
    editingItem?.metadata?.author ?? initialDraft?.metadata?.author ?? '',
  );
  const [siteName, setSiteName] = useState(
    editingItem?.metadata?.siteName ?? initialDraft?.metadata?.siteName ?? '',
  );
  const [publishedDate, setPublishedDate] = useState(
    editingItem?.metadata?.publishedDate ?? initialDraft?.metadata?.publishedDate ?? '',
  );
  const [showMeta, setShowMeta] = useState(Boolean(author || siteName || publishedDate));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const addTagFromInput = (raw: string) => {
    const pieces = raw
      .split(/[,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (pieces.length > 0) {
      setTags((prev) => normalizeTags([...prev, ...pieces]));
    }
    setTagInput('');
  };

  const toggleCollection = (id: string) => {
    setCollectionIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const suggestedTags = existingTags.filter(
    (t) => !tags.some((selected) => selected.toLowerCase() === t.toLowerCase()),
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const urlCheck = validateAndFormatUrl(url);
    if (!urlCheck.valid) {
      setError(urlCheck.error ?? 'Please enter a valid web URL.');
      return;
    }

    const finalTags = tagInput.trim()
      ? normalizeTags([...tags, ...tagInput.split(/[,;]+/)])
      : tags;

    setError(null);
    setSaving(true);
    try {
      const ok = await onSave(
        {
          url: urlCheck.formattedUrl,
          title: title.trim() || undefined,
          description: description.trim(),
          sourceType,
          notes: notes.trim(),
          tags: finalTags,
          collectionIds,
          metadata:
            author.trim() || siteName.trim() || publishedDate.trim()
              ? {
                  author: author.trim() || undefined,
                  siteName: siteName.trim() || undefined,
                  publishedDate: publishedDate.trim() || undefined,
                }
              : undefined,
        },
        editingItem?.id,
      );
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={mode === 'edit' ? 'Edit Reference' : 'Save Reference'}
      subtitle="All metadata is stored locally and manually editable — CurateBase never scrapes external pages."
      onClose={onClose}
      maxWidth={640}
      footer={
        <div className="modal-actions-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="reference-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {mode === 'edit' ? 'Save Changes' : 'Save to Library'}
          </button>
        </div>
      }
    >
      <form id="reference-form" className="form-stack" onSubmit={handleSubmit}>
        {error && (
          <div className="form-alert form-alert-danger" role="alert">
            {error}
          </div>
        )}

        <div className="field">
          <label htmlFor="ref-url">URL *</label>
          <input
            id="ref-url"
            type="text"
            inputMode="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            placeholder="https://example.com/resource"
            required
          />
        </div>

        <div className="form-row-2">
          <div className="field">
            <label htmlFor="ref-title">Title</label>
            <input
              id="ref-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Readable title (optional)"
            />
          </div>
          <div className="field">
            <label htmlFor="ref-type">Source type</label>
            <select
              id="ref-type"
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as SourceType)}
            >
              {SOURCE_TYPES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="field">
          <label htmlFor="ref-description">Description</label>
          <textarea
            id="ref-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this link about?"
          />
        </div>

        <div className="field">
          <label htmlFor="ref-notes">Personal notes</label>
          <textarea
            id="ref-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Why did you save it? Key takeaways, quotes, or reminders…"
          />
        </div>

        <div className="field">
          <label htmlFor="ref-tags-input">Tags</label>
          <div className="tag-editor">
            {tags.map((tag) => (
              <span key={tag} className="tag-chip-edit">
                #{tag}
                <button
                  type="button"
                  aria-label={`Remove tag ${tag}`}
                  onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <input
              id="ref-tags-input"
              type="text"
              list="existing-tags-datalist"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  addTagFromInput(tagInput);
                } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
                  setTags((prev) => prev.slice(0, -1));
                }
              }}
              onBlur={() => {
                if (tagInput.trim()) addTagFromInput(tagInput);
              }}
              placeholder={tags.length === 0 ? 'Type tags and press Enter or comma…' : 'Add tag…'}
            />
            <datalist id="existing-tags-datalist">
              {suggestedTags.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="field">
          <span className="field-label">Collections (select one or more)</span>
          {collections.length === 0 ? (
            <p className="field-hint">No collections yet. Save now or create one in the sidebar.</p>
          ) : (
            <div className="collection-checkbox-grid">
              {collections.map((col) => (
                <label key={col.id} className="collection-checkbox-item">
                  <input
                    type="checkbox"
                    checked={collectionIds.includes(col.id)}
                    onChange={() => toggleCollection(col.id)}
                  />
                  <span className="collection-dot" style={{ backgroundColor: col.color }} />
                  <span>{col.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="meta-disclosure">
          <button
            type="button"
            className="meta-disclosure-toggle"
            aria-expanded={showMeta}
            onClick={() => setShowMeta((v) => !v)}
          >
            {showMeta ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            Optional metadata (author, site name, published date)
          </button>
          {showMeta && (
            <div className="meta-disclosure-body form-row-3">
              <div className="field">
                <label htmlFor="ref-author">Author</label>
                <input
                  id="ref-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="field">
                <label htmlFor="ref-sitename">Site name</label>
                <input
                  id="ref-sitename"
                  type="text"
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="field">
                <label htmlFor="ref-pubdate">Published</label>
                <input
                  id="ref-pubdate"
                  type="text"
                  value={publishedDate}
                  onChange={(e) => setPublishedDate(e.target.value)}
                  placeholder="YYYY or YYYY-MM-DD"
                />
              </div>
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
};
