import React from 'react';
import { LayoutGrid, List, Search, X } from 'lucide-react';
import {
  SOURCE_TYPES,
  type Collection,
  type DateFilterPreset,
  type FilterState,
  type SortOption,
  type SourceType,
  type ViewMode,
} from '../types/models';
import { hasActiveFilters } from '../utils/searchAndFilter';

interface FilterToolbarProps {
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  filters: FilterState;
  collections: Collection[];
  viewMode: ViewMode;
  resultCount: number;
  totalCount: number;
  onUpdateFilters: (patch: Partial<FilterState>) => void;
  onToggleTag: (tag: string) => void;
  onClearFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  searchInputRef,
  filters,
  collections,
  viewMode,
  resultCount,
  totalCount,
  onUpdateFilters,
  onToggleTag,
  onClearFilters,
  onChangeViewMode,
}) => {
  const active = hasActiveFilters(filters);
  const cf = filters.collectionFilter;
  const activeCollectionName =
    cf.kind === 'collection'
      ? collections.find((c) => c.id === cf.id)?.name
      : cf.kind === 'uncategorized'
        ? 'Uncategorized'
        : null;

  return (
    <section className="filter-toolbar" aria-label="Search, filter, and sort references">
      <div className="filter-row-main">
        <div className="search-box">
          <Search size={16} className="search-icon" aria-hidden="true" />
          <label htmlFor="library-search" className="sr-only">
            Search references
          </label>
          <input
            ref={searchInputRef}
            id="library-search"
            type="search"
            value={filters.query}
            onChange={(e) => onUpdateFilters({ query: e.target.value })}
            placeholder="Search titles, URLs, notes, tags… (press /)"
          />
          {filters.query && (
            <button
              type="button"
              className="icon-btn icon-btn-xs search-clear"
              aria-label="Clear search query"
              onClick={() => onUpdateFilters({ query: '' })}
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="filter-controls">
          <label className="sr-only" htmlFor="filter-source-type">
            Filter by source type
          </label>
          <select
            id="filter-source-type"
            value={filters.sourceType}
            onChange={(e) =>
              onUpdateFilters({ sourceType: e.target.value as SourceType | 'all' })
            }
          >
            <option value="all">All types</option>
            {SOURCE_TYPES.map((st) => (
              <option key={st.value} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>

          <label className="sr-only" htmlFor="filter-date">
            Filter by date added
          </label>
          <select
            id="filter-date"
            value={filters.datePreset}
            onChange={(e) =>
              onUpdateFilters({
                datePreset: e.target.value as DateFilterPreset,
                ...(e.target.value !== 'custom' ? { dateFrom: '', dateTo: '' } : {}),
              })
            }
          >
            <option value="all">Any date</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom range…</option>
          </select>

          <label className="sr-only" htmlFor="sort-references">
            Sort references
          </label>
          <select
            id="sort-references"
            value={filters.sortBy}
            onChange={(e) => onUpdateFilters({ sortBy: e.target.value as SortOption })}
          >
            <option value="newest">Recently added</option>
            <option value="oldest">Oldest first</option>
            <option value="updated">Recently updated</option>
            <option value="title-asc">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
            <option value="source-type">Source type</option>
          </select>

          <div className="view-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              title="List view"
              onClick={() => onChangeViewMode('list')}
            >
              <List size={16} />
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
              aria-pressed={viewMode === 'cards'}
              aria-label="Compact card view"
              title="Compact card view"
              onClick={() => onChangeViewMode('cards')}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        </div>
      </div>

      {filters.datePreset === 'custom' && (
        <div className="custom-date-row">
          <label>
            From
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => onUpdateFilters({ dateFrom: e.target.value })}
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => onUpdateFilters({ dateTo: e.target.value })}
            />
          </label>
        </div>
      )}

      <div className="filter-status-row">
        <span className="result-count">
          Showing <strong>{resultCount}</strong> of {totalCount} reference
          {totalCount === 1 ? '' : 's'}
        </span>

        {active && (
          <div className="active-chips">
            {activeCollectionName && (
              <span className="filter-chip">
                Collection: {activeCollectionName}
                <button
                  type="button"
                  aria-label="Clear collection filter"
                  onClick={() => onUpdateFilters({ collectionFilter: { kind: 'all' } })}
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filters.sourceType !== 'all' && (
              <span className="filter-chip">
                Type: {filters.sourceType}
                <button
                  type="button"
                  aria-label="Clear source type filter"
                  onClick={() => onUpdateFilters({ sourceType: 'all' })}
                >
                  <X size={12} />
                </button>
              </span>
            )}
            {filters.selectedTags.map((tag) => (
              <span key={tag} className="filter-chip">
                #{tag}
                <button
                  type="button"
                  aria-label={`Remove tag filter ${tag}`}
                  onClick={() => onToggleTag(tag)}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <button type="button" className="btn-link" onClick={onClearFilters}>
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
