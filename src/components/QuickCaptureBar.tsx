import React, { useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import type { ReferenceDraft } from '../types/models';
import { validateAndFormatUrl } from '../utils/url';

interface QuickCaptureBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  activeCollectionId: string | null;
  onQuickSave: (draft: ReferenceDraft) => Promise<boolean>;
  onOpenFullForm: (prefill: ReferenceDraft) => void;
}

/**
 * Minimal quick-capture bar: URL required, optional title & quick note.
 * Users can enrich tags, collections, description, and metadata later.
 */
export const QuickCaptureBar: React.FC<QuickCaptureBarProps> = ({
  inputRef,
  activeCollectionId,
  onQuickSave,
  onOpenFullForm,
}) => {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAndFormatUrl(url);
    if (!check.valid) {
      setError(check.error ?? 'Please enter a valid URL.');
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const ok = await onQuickSave({
        url: check.formattedUrl,
        title: title.trim() || undefined,
        notes: notes.trim() || undefined,
        sourceType: 'website',
        collectionIds: activeCollectionId ? [activeCollectionId] : [],
      });
      if (ok) {
        setUrl('');
        setTitle('');
        setNotes('');
        setExpanded(false);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="quick-capture" aria-label="Quick capture reference">
      <form onSubmit={handleSubmit} className="quick-capture-form">
        <div className="quick-capture-main">
          <div className="quick-capture-url-wrap">
            <label htmlFor="quick-capture-url" className="sr-only">
              URL to save
            </label>
            <input
              ref={inputRef}
              id="quick-capture-url"
              type="text"
              inputMode="url"
              value={url}
              onFocus={() => setExpanded(true)}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Paste a URL to save quickly… (press n to focus)"
              aria-invalid={Boolean(error)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving || !url.trim()}>
            <Plus size={16} />
            Quick Save
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              onOpenFullForm({
                url: url.trim(),
                title: title.trim() || undefined,
                notes: notes.trim() || undefined,
                collectionIds: activeCollectionId ? [activeCollectionId] : [],
              })
            }
          >
            <SlidersHorizontal size={15} />
            <span className="hide-mobile">Full Form</span>
          </button>
        </div>

        {(expanded || title || notes) && (
          <div className="quick-capture-extra">
            <div>
              <label htmlFor="quick-capture-title" className="sr-only">
                Optional title
              </label>
              <input
                id="quick-capture-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional title (derived from URL if blank)"
              />
            </div>
            <div>
              <label htmlFor="quick-capture-note" className="sr-only">
                Optional quick note
              </label>
              <input
                id="quick-capture-note"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional quick note — enrich later"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="quick-capture-error" role="alert">
            {error}
          </p>
        )}
      </form>
    </section>
  );
};
