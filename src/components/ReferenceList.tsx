import React from 'react';
import {
  BookOpen,
  Code2,
  ExternalLink,
  FileText,
  Globe,
  Lightbulb,
  Pencil,
  PlayCircle,
  ScrollText,
  StickyNote,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { Collection, ReferenceItem, SourceType, ViewMode } from '../types/models';
import { getDisplayHost, isSafeHttpUrl } from '../utils/url';

interface ReferenceListProps {
  items: ReferenceItem[];
  collections: Collection[];
  viewMode: ViewMode;
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  onSelectCollection: (id: string) => void;
  onEdit: (item: ReferenceItem) => void;
  onDelete: (item: ReferenceItem) => void;
  emptyReason: 'empty-library' | 'no-matches';
  onClearFilters: () => void;
  onAddNew: () => void;
}

const SOURCE_ICON: Record<SourceType, React.FC<{ size?: number }>> = {
  article: FileText,
  documentation: BookOpen,
  video: PlayCircle,
  repository: Code2,
  tool: Wrench,
  website: Globe,
  paper: ScrollText,
  idea: Lightbulb,
};

const SOURCE_LABEL: Record<SourceType, string> = {
  article: 'Article',
  documentation: 'Docs',
  video: 'Video',
  repository: 'Repo',
  tool: 'Tool',
  website: 'Website',
  paper: 'Paper',
  idea: 'Idea',
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export const ReferenceList: React.FC<ReferenceListProps> = ({
  items,
  collections,
  viewMode,
  selectedTags,
  onToggleTag,
  onSelectCollection,
  onEdit,
  onDelete,
  emptyReason,
  onClearFilters,
  onAddNew,
}) => {
  const collectionMap = new Map<string, Collection>(collections.map((c) => [c.id, c]));

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <BookOpen size={32} className="empty-state-icon" aria-hidden="true" />
        {emptyReason === 'empty-library' ? (
          <>
            <h3>Your shelf is empty</h3>
            <p>
              Paste a URL into Quick Capture above, save a detailed reference, or import browser
              bookmarks to start building your local library.
            </p>
            <button type="button" className="btn btn-primary" onClick={onAddNew}>
              Add First Reference
            </button>
          </>
        ) : (
          <>
            <h3>No matching references</h3>
            <p>Try broadening your search terms or clearing active tag, type, or date filters.</p>
            <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
              Clear All Filters
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={viewMode === 'cards' ? 'ref-grid' : 'ref-list'} role="list">
      {items.map((item) => {
        const Icon = SOURCE_ICON[item.sourceType] ?? Globe;
        const safeUrl = isSafeHttpUrl(item.url);
        const host = getDisplayHost(item.url);
        const assignedCollections = item.collectionIds
          .map((id) => collectionMap.get(id))
          .filter((c): c is Collection => Boolean(c));

        return (
          <article key={item.id} className="ref-item" role="listitem">
            <div className="ref-item-top">
              <div className="ref-title-group">
                <span className={`source-badge source-${item.sourceType}`}>
                  <Icon size={12} />
                  {SOURCE_LABEL[item.sourceType]}
                </span>
                <h3 className="ref-title">
                  {safeUrl ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ref-link"
                    >
                      {item.title}
                      {'\u00A0'}
                      <ExternalLink size={13} className="ref-ext-icon" aria-hidden="true" />
                    </a>
                  ) : (
                    <span>{item.title}</span>
                  )}
                </h3>
              </div>

              <div className="ref-actions">
                <button
                  type="button"
                  className="icon-btn icon-btn-sm"
                  aria-label={`Edit ${item.title}`}
                  title="Edit / enrich reference"
                  onClick={() => onEdit(item)}
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn-sm icon-btn-danger"
                  aria-label={`Delete ${item.title}`}
                  title="Delete reference"
                  onClick={() => onDelete(item)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="ref-url-line">
              <span className="ref-host">{host}</span>
              <span className="ref-sep" aria-hidden="true">
                ·
              </span>
              <span className="ref-date">{formatDate(item.createdAt)}</span>
              {item.metadata?.author && (
                <>
                  <span className="ref-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="ref-meta-author">{item.metadata.author}</span>
                </>
              )}
            </div>

            {item.description && <p className="ref-description">{item.description}</p>}

            {item.notes && (
              <div className="ref-note">
                <StickyNote size={13} className="ref-note-icon" aria-hidden="true" />
                <span>{item.notes}</span>
              </div>
            )}

            {(assignedCollections.length > 0 || item.tags.length > 0) && (
              <div className="ref-meta-row">
                {assignedCollections.map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    className="collection-badge"
                    onClick={() => onSelectCollection(col.id)}
                    title={`Filter by collection: ${col.name}`}
                  >
                    <span
                      className="collection-dot"
                      style={{ backgroundColor: col.color }}
                      aria-hidden="true"
                    />
                    {col.name}
                  </button>
                ))}
                {item.tags.map((tag) => {
                  const isSelected = selectedTags.some(
                    (t) => t.toLowerCase() === tag.toLowerCase(),
                  );
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`tag-pill ${isSelected ? 'active' : ''}`}
                      onClick={() => onToggleTag(tag)}
                      title={`Filter by tag #${tag}`}
                    >
                      #{tag}
                    </button>
                  );
                })}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
