import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Menu, Plus } from 'lucide-react';
import {
  DEFAULT_FILTER_STATE,
  type Collection,
  type DuplicatePolicy,
  type FilterState,
  type ReferenceDraft,
  type ReferenceItem,
  type ViewMode,
  type VisualThemeId,
} from '../types/models';
import { computeTagCounts, filterAndSortReferences, hasActiveFilters } from '../utils/searchAndFilter';
import { serializeLibrary, slugifyFilename, triggerFileDownload } from '../utils/jsonTransfer';
import { useLibrary } from './useLibrary';
import { Sidebar } from '../components/Sidebar';
import { QuickCaptureBar } from '../components/QuickCaptureBar';
import { FilterToolbar } from '../components/FilterToolbar';
import { ReferenceList } from '../components/ReferenceList';
import { ReferenceModal } from '../components/ReferenceModal';
import { CollectionModal } from '../components/CollectionModal';
import { DuplicateModal } from '../components/DuplicateModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { ImportBookmarksModal } from '../components/ImportBookmarksModal';
import { DataTransferModal } from '../components/DataTransferModal';

const STORAGE_THEME_KEY = 'curatebase_theme';
const STORAGE_VIEW_KEY = 'curatebase_view';

interface PendingDuplicate {
  existing: ReferenceItem;
  incoming: ReferenceDraft;
  editingId?: string;
}

interface CurateBaseAppProps {
  dbName?: string;
}

export const CurateBaseApp: React.FC<CurateBaseAppProps> = ({ dbName }) => {
  const library = useLibrary(dbName);

  const [theme, setTheme] = useState<VisualThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'library' || saved === 'notebook' || saved === 'compact') return saved;
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    return 'notebook';
  });

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_VIEW_KEY);
      if (saved === 'list' || saved === 'cards') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'list';
  });

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [refModal, setRefModal] = useState<{
    mode: 'create' | 'edit';
    editingItem?: ReferenceItem | null;
    initialDraft?: ReferenceDraft;
  } | null>(null);

  const [colModal, setColModal] = useState<{ editing?: Collection | null } | null>(null);
  const [pendingDuplicate, setPendingDuplicate] = useState<PendingDuplicate | null>(null);
  const [confirmDeleteRef, setConfirmDeleteRef] = useState<ReferenceItem | null>(null);
  const [confirmDeleteCol, setConfirmDeleteCol] = useState<Collection | null>(null);
  const [showImportBookmarks, setShowImportBookmarks] = useState(false);
  const [showDataTransfer, setShowDataTransfer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const quickCaptureRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_VIEW_KEY, viewMode);
    } catch {
      // Ignore
    }
  }, [viewMode]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Global keyboard shortcuts (/ to search, n for quick capture)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditingField) return;
      if (
        refModal ||
        colModal ||
        pendingDuplicate ||
        confirmDeleteRef ||
        confirmDeleteCol ||
        showImportBookmarks ||
        showDataTransfer
      ) {
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        quickCaptureRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    refModal,
    colModal,
    pendingDuplicate,
    confirmDeleteRef,
    confirmDeleteCol,
    showImportBookmarks,
    showDataTransfer,
  ]);

  const notify = (message: string) => setToast(message);

  const collectionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of library.references) {
      for (const id of item.collectionIds) {
        counts.set(id, (counts.get(id) ?? 0) + 1);
      }
    }
    return counts;
  }, [library.references]);

  const uncategorizedCount = useMemo(() => {
    const validIds = new Set(library.collections.map((c) => c.id));
    return library.references.filter(
      (item) => !item.collectionIds.some((id) => validIds.has(id)),
    ).length;
  }, [library.collections, library.references]);

  const tagCounts = useMemo(() => computeTagCounts(library.references), [library.references]);

  const filteredItems = useMemo(
    () => filterAndSortReferences(library.references, library.collections, filters),
    [library.references, library.collections, filters],
  );

  const activeCollection = useMemo(() => {
    const cf = filters.collectionFilter;
    if (cf.kind !== 'collection') return null;
    return library.collections.find((c) => c.id === cf.id) ?? null;
  }, [filters.collectionFilter, library.collections]);

  const headingTitle = activeCollection
    ? activeCollection.name
    : filters.collectionFilter.kind === 'uncategorized'
      ? 'Uncategorized'
      : 'All References';

  const headingSubtitle = activeCollection?.description
    ? activeCollection.description
    : filters.collectionFilter.kind === 'uncategorized'
      ? 'Saved links not yet placed in any collection.'
      : 'Your private, searchable research shelf stored locally in this browser.';

  const updateFilters = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const toggleTag = (tag: string) => {
    setFilters((prev) => {
      const exists = prev.selectedTags.some((t) => t.toLowerCase() === tag.toLowerCase());
      return {
        ...prev,
        selectedTags: exists
          ? prev.selectedTags.filter((t) => t.toLowerCase() !== tag.toLowerCase())
          : [...prev.selectedTags, tag],
      };
    });
  };

  const clearFilters = () => {
    setFilters((prev) => ({
      ...DEFAULT_FILTER_STATE,
      sortBy: prev.sortBy,
    }));
  };

  const handleSaveReference = async (
    draft: ReferenceDraft,
    existingId?: string,
  ): Promise<boolean> => {
    const result = await library.saveReference(draft, { existingId });
    if (result.status === 'saved') {
      notify(existingId ? 'Reference updated.' : 'Reference saved locally.');
      return true;
    }
    if (result.status === 'duplicate' && result.existing && result.normalizedDraft) {
      setPendingDuplicate({
        existing: result.existing,
        incoming: result.normalizedDraft,
        editingId: existingId,
      });
      return false;
    }
    if (result.error) notify(result.error);
    return false;
  };

  const handleDuplicateMerge = async () => {
    if (!pendingDuplicate) return;
    await library.mergeIntoExisting(pendingDuplicate.existing, pendingDuplicate.incoming);
    setPendingDuplicate(null);
    setRefModal(null);
    notify('Merged into existing reference without losing data.');
  };

  const handleDuplicateKeepBoth = async () => {
    if (!pendingDuplicate) return;
    await library.saveReference(pendingDuplicate.incoming, {
      existingId: pendingDuplicate.editingId,
      allowDuplicate: true,
    });
    setPendingDuplicate(null);
    setRefModal(null);
    notify('Saved both references.');
  };

  const handleCommitBookmarkImport = async (
    newCols: Collection[],
    refs: ReferenceItem[],
    policy: DuplicatePolicy,
  ) => {
    const summary = await library.importRecords(newCols, refs, 'merge', policy);
    notify(
      `Imported bookmarks: ${summary.addedRefs} added, ${summary.mergedRefs} merged, ${summary.skippedRefs} skipped.`,
    );
    return summary;
  };

  const handleExportActiveCollection = () => {
    if (!activeCollection) return;
    const refs = library.references.filter((r) => r.collectionIds.includes(activeCollection.id));
    const json = serializeLibrary([activeCollection], refs, 'collection');
    triggerFileDownload(
      `curatebase-${slugifyFilename(activeCollection.name)}.json`,
      json,
      'application/json',
    );
    notify(`Exported "${activeCollection.name}" (${refs.length} references).`);
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        open={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        totalCount={library.references.length}
        uncategorizedCount={uncategorizedCount}
        collections={library.collections}
        collectionCounts={collectionCounts}
        collectionFilter={filters.collectionFilter}
        onSelectCollectionFilter={(collectionFilter) => updateFilters({ collectionFilter })}
        onCreateCollection={() => setColModal({ editing: null })}
        onEditCollection={(col) => setColModal({ editing: col })}
        onDeleteCollection={(col) => setConfirmDeleteCol(col)}
        tagCounts={tagCounts}
        selectedTags={filters.selectedTags}
        onToggleTag={toggleTag}
        theme={theme}
        onChangeTheme={setTheme}
        onOpenImportBookmarks={() => setShowImportBookmarks(true)}
        onOpenDataTransfer={() => setShowDataTransfer(true)}
      />

      <main id="main-content" className="main-area" tabIndex={-1}>
        <header className="main-header">
          <div className="main-header-left">
            <button
              type="button"
              className="icon-btn mobile-only"
              aria-label="Open navigation menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="page-title">
                {activeCollection && (
                  <span
                    className="collection-dot-lg"
                    style={{ backgroundColor: activeCollection.color }}
                    aria-hidden="true"
                  />
                )}
                {headingTitle}
              </h1>
              <p className="page-subtitle">{headingSubtitle}</p>
            </div>
          </div>

          <div className="main-header-actions">
            {activeCollection && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportActiveCollection}
              >
                <Download size={14} />
                <span className="hide-mobile">Export Collection</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                setRefModal({
                  mode: 'create',
                  initialDraft: {
                    url: '',
                    collectionIds: activeCollection ? [activeCollection.id] : [],
                  },
                })
              }
            >
              <Plus size={15} />
              Save Reference
            </button>
          </div>
        </header>

        {library.error && (
          <div className="form-alert form-alert-danger" role="alert">
            {library.error}
          </div>
        )}

        <QuickCaptureBar
          inputRef={quickCaptureRef}
          activeCollectionId={activeCollection?.id ?? null}
          onQuickSave={(draft) => handleSaveReference(draft)}
          onOpenFullForm={(prefill) =>
            setRefModal({ mode: 'create', initialDraft: prefill })
          }
        />

        <FilterToolbar
          searchInputRef={searchInputRef}
          filters={filters}
          collections={library.collections}
          viewMode={viewMode}
          resultCount={filteredItems.length}
          totalCount={library.references.length}
          onUpdateFilters={updateFilters}
          onToggleTag={toggleTag}
          onClearFilters={clearFilters}
          onChangeViewMode={setViewMode}
        />

        {library.loading ? (
          <div className="loading-state" role="status">
            Loading your local library…
          </div>
        ) : (
          <ReferenceList
            items={filteredItems}
            collections={library.collections}
            viewMode={viewMode}
            selectedTags={filters.selectedTags}
            onToggleTag={toggleTag}
            onSelectCollection={(id) =>
              updateFilters({ collectionFilter: { kind: 'collection', id } })
            }
            onEdit={(item) => setRefModal({ mode: 'edit', editingItem: item })}
            onDelete={(item) => setConfirmDeleteRef(item)}
            emptyReason={
              library.references.length === 0 && !hasActiveFilters(filters)
                ? 'empty-library'
                : 'no-matches'
            }
            onClearFilters={clearFilters}
            onAddNew={() => setRefModal({ mode: 'create', initialDraft: { url: '' } })}
          />
        )}
      </main>

      {refModal && (
        <ReferenceModal
          mode={refModal.mode}
          editingItem={refModal.editingItem}
          initialDraft={refModal.initialDraft}
          collections={library.collections}
          existingTags={tagCounts.map((t) => t.tag)}
          onSave={handleSaveReference}
          onClose={() => setRefModal(null)}
        />
      )}

      {colModal && (
        <CollectionModal
          initial={colModal.editing}
          existingNames={library.collections.map((c) => c.name)}
          onSave={async (draft, existingId) => {
            await library.saveCollection(draft, existingId);
            notify(existingId ? 'Collection updated.' : `Collection "${draft.name}" created.`);
          }}
          onClose={() => setColModal(null)}
        />
      )}

      {pendingDuplicate && (
        <DuplicateModal
          existing={pendingDuplicate.existing}
          incoming={pendingDuplicate.incoming}
          collections={library.collections}
          onMerge={handleDuplicateMerge}
          onKeepBoth={handleDuplicateKeepBoth}
          onCancel={() => setPendingDuplicate(null)}
        />
      )}

      {confirmDeleteRef && (
        <ConfirmModal
          title="Delete Reference"
          message={`Remove "${confirmDeleteRef.title}" from your local library? This cannot be undone unless you have a JSON backup.`}
          confirmLabel="Delete"
          destructive
          onConfirm={async () => {
            await library.removeReference(confirmDeleteRef.id);
            notify('Reference deleted.');
            setConfirmDeleteRef(null);
          }}
          onCancel={() => setConfirmDeleteRef(null)}
        />
      )}

      {confirmDeleteCol && (
        <ConfirmModal
          title="Delete Collection"
          message={`Delete the collection "${confirmDeleteCol.name}"? References inside it will NOT be deleted — they will simply be detached from this collection.`}
          confirmLabel="Delete Collection"
          destructive
          onConfirm={async () => {
            const deletedId = confirmDeleteCol.id;
            await library.removeCollection(deletedId);
            if (
              filters.collectionFilter.kind === 'collection' &&
              filters.collectionFilter.id === deletedId
            ) {
              updateFilters({ collectionFilter: { kind: 'all' } });
            }
            notify(`Collection "${confirmDeleteCol.name}" deleted.`);
            setConfirmDeleteCol(null);
          }}
          onCancel={() => setConfirmDeleteCol(null)}
        />
      )}

      {showImportBookmarks && (
        <ImportBookmarksModal
          existingReferences={library.references}
          existingCollections={library.collections}
          onCommitImport={handleCommitBookmarkImport}
          onClose={() => setShowImportBookmarks(false)}
        />
      )}

      {showDataTransfer && (
        <DataTransferModal
          collections={library.collections}
          references={library.references}
          onCommitImport={library.importRecords}
          onResetStarter={library.resetStarterLibrary}
          onClearAll={library.clearLibrary}
          onNotify={notify}
          onClose={() => setShowDataTransfer(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
};
