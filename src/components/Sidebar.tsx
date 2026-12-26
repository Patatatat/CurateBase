import React from 'react';
import {
  Bookmark,
  Database,
  Download,
  FolderPlus,
  Inbox,
  Library,
  Pencil,
  ShieldCheck,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { Collection, CollectionFilter, VisualThemeId } from '../types/models';
import type { TagCount } from '../utils/searchAndFilter';
import { BrandMark } from './BrandMark';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  totalCount: number;
  uncategorizedCount: number;
  collections: Collection[];
  collectionCounts: Map<string, number>;
  collectionFilter: CollectionFilter;
  onSelectCollectionFilter: (filter: CollectionFilter) => void;
  onCreateCollection: () => void;
  onEditCollection: (collection: Collection) => void;
  onDeleteCollection: (collection: Collection) => void;
  tagCounts: TagCount[];
  selectedTags: string[];
  onToggleTag: (tag: string) => void;
  theme: VisualThemeId;
  onChangeTheme: (theme: VisualThemeId) => void;
  onOpenImportBookmarks: () => void;
  onOpenDataTransfer: () => void;
}

const THEME_OPTIONS: { id: VisualThemeId; label: string; short: string }[] = [
  { id: 'library', label: 'A · Digital Library', short: 'A' },
  { id: 'notebook', label: 'B · Notebook', short: 'B' },
  { id: 'compact', label: 'C · Compact', short: 'C' },
];

export const Sidebar: React.FC<SidebarProps> = ({
  open,
  onCloseMobile,
  totalCount,
  uncategorizedCount,
  collections,
  collectionCounts,
  collectionFilter,
  onSelectCollectionFilter,
  onCreateCollection,
  onEditCollection,
  onDeleteCollection,
  tagCounts,
  selectedTags,
  onToggleTag,
  theme,
  onChangeTheme,
  onOpenImportBookmarks,
  onOpenDataTransfer,
}) => {
  const isAllActive = collectionFilter.kind === 'all';
  const isUncatActive = collectionFilter.kind === 'uncategorized';

  return (
    <>
      {open && (
        <div
          className="sidebar-scrim"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`sidebar ${open ? 'sidebar-open' : ''}`}
        aria-label="Library navigation"
      >
        <div className="sidebar-brand">
          <a href="./" className="brand-link" title="Back to CurateBase overview">
            <BrandMark size={28} />
            <div>
              <span className="brand-name">CurateBase</span>
              <span className="brand-tagline">Personal Research Shelf</span>
            </div>
          </a>
          <button
            type="button"
            className="icon-btn mobile-only"
            aria-label="Close navigation menu"
            onClick={onCloseMobile}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-scroll" aria-label="Collections and tags">
          <div className="sidebar-section">
            <button
              type="button"
              className={`nav-item ${isAllActive ? 'active' : ''}`}
              onClick={() => {
                onSelectCollectionFilter({ kind: 'all' });
                onCloseMobile();
              }}
            >
              <Library size={16} />
              <span className="nav-label">All References</span>
              <span className="nav-count">{totalCount}</span>
            </button>
            <button
              type="button"
              className={`nav-item ${isUncatActive ? 'active' : ''}`}
              onClick={() => {
                onSelectCollectionFilter({ kind: 'uncategorized' });
                onCloseMobile();
              }}
            >
              <Inbox size={16} />
              <span className="nav-label">Uncategorized</span>
              <span className="nav-count">{uncategorizedCount}</span>
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-heading">
                <Bookmark size={13} />
                Collections
              </span>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                aria-label="Create new collection"
                title="New collection"
                onClick={onCreateCollection}
              >
                <FolderPlus size={15} />
              </button>
            </div>
            {collections.length === 0 ? (
              <p className="sidebar-empty">No collections yet.</p>
            ) : (
              <ul className="nav-list">
                {collections.map((col) => {
                  const active =
                    collectionFilter.kind === 'collection' && collectionFilter.id === col.id;
                  const count = collectionCounts.get(col.id) ?? 0;
                  return (
                    <li key={col.id} className="nav-list-item">
                      <button
                        type="button"
                        className={`nav-item ${active ? 'active' : ''}`}
                        onClick={() => {
                          onSelectCollectionFilter({ kind: 'collection', id: col.id });
                          onCloseMobile();
                        }}
                      >
                        <span
                          className="collection-dot"
                          style={{ backgroundColor: col.color }}
                          aria-hidden="true"
                        />
                        <span className="nav-label">{col.name}</span>
                        <span className="nav-count">{count}</span>
                      </button>
                      <div className="nav-item-actions">
                        <button
                          type="button"
                          className="icon-btn icon-btn-xs"
                          aria-label={`Edit collection ${col.name}`}
                          title="Edit collection"
                          onClick={() => onEditCollection(col)}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-xs icon-btn-danger"
                          aria-label={`Delete collection ${col.name}`}
                          title="Delete collection"
                          onClick={() => onDeleteCollection(col)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-heading">
                <Tag size={13} />
                Tags
              </span>
            </div>
            {tagCounts.length === 0 ? (
              <p className="sidebar-empty">Add tags to filter quickly.</p>
            ) : (
              <div className="sidebar-tags">
                {tagCounts.map(({ tag, count }) => {
                  const active = selectedTags.some(
                    (t) => t.toLowerCase() === tag.toLowerCase(),
                  );
                  return (
                    <button
                      key={tag}
                      type="button"
                      className={`sidebar-tag-pill ${active ? 'active' : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        onToggleTag(tag);
                        onCloseMobile();
                      }}
                    >
                      <span>#{tag}</span>
                      <span className="tag-count">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="theme-switcher" role="group" aria-label="Visual direction theme">
            <span className="theme-switcher-label">Visual style</span>
            <div className="theme-switcher-buttons">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.label}
                  aria-label={opt.label}
                  aria-pressed={theme === opt.id}
                  className={`theme-btn ${theme === opt.id ? 'active' : ''}`}
                  onClick={() => onChangeTheme(opt.id)}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>

          <div className="sidebar-data-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-full"
              onClick={() => {
                onOpenImportBookmarks();
                onCloseMobile();
              }}
            >
              <Upload size={14} />
              Import Bookmarks
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-full"
              onClick={() => {
                onOpenDataTransfer();
                onCloseMobile();
              }}
            >
              <Download size={14} />
              Backup &amp; JSON
            </button>
          </div>

          <div className="local-privacy-badge" title="All data stays inside your browser IndexedDB">
            <ShieldCheck size={14} />
            <span>
              <Database size={12} className="inline-icon" /> Local-first · No account · No tracking
            </span>
          </div>
        </div>
      </aside>
    </>
  );
};
