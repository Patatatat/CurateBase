export type SourceType =
  | 'article'
  | 'documentation'
  | 'video'
  | 'repository'
  | 'tool'
  | 'website'
  | 'paper'
  | 'idea';

export type VisualThemeId = 'library' | 'notebook' | 'compact';

export type ViewMode = 'list' | 'cards';

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'title-asc'
  | 'title-desc'
  | 'source-type'
  | 'updated';

export type DateFilterPreset = 'all' | 'today' | '7d' | '30d' | '90d' | 'custom';

export interface Collection {
  id: string;
  name: string;
  color: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReferenceMetadata {
  author?: string;
  siteName?: string;
  publishedDate?: string;
}

export interface ReferenceItem {
  id: string;
  url: string;
  normalizedUrl: string;
  title: string;
  description: string;
  sourceType: SourceType;
  notes: string;
  tags: string[];
  collectionIds: string[];
  createdAt: string;
  updatedAt: string;
  metadata?: ReferenceMetadata;
}

export interface ReferenceDraft {
  url: string;
  title?: string;
  description?: string;
  sourceType?: SourceType;
  notes?: string;
  tags?: string[];
  collectionIds?: string[];
  metadata?: ReferenceMetadata;
  createdAt?: string;
}

export interface CollectionDraft {
  name: string;
  color: string;
  description?: string;
}

export interface LibraryExportV2 {
  schemaVersion: 2;
  exportedAt: string;
  app: 'CurateBase';
  scope?: 'full' | 'collection';
  collections: Collection[];
  references: ReferenceItem[];
}

export type CollectionFilter =
  | { kind: 'all' }
  | { kind: 'uncategorized' }
  | { kind: 'collection'; id: string };

export interface FilterState {
  query: string;
  collectionFilter: CollectionFilter;
  selectedTags: string[];
  sourceType: SourceType | 'all';
  datePreset: DateFilterPreset;
  dateFrom: string;
  dateTo: string;
  sortBy: SortOption;
}

export type DuplicatePolicy = 'skip' | 'merge' | 'keep-both';

export const SOURCE_TYPES: { value: SourceType; label: string }[] = [
  { value: 'article', label: 'Article' },
  { value: 'documentation', label: 'Documentation' },
  { value: 'video', label: 'Video' },
  { value: 'repository', label: 'Repository' },
  { value: 'tool', label: 'Tool' },
  { value: 'website', label: 'Website' },
  { value: 'paper', label: 'Paper / Guide' },
  { value: 'idea', label: 'Idea / Note' },
];

export const COLLECTION_COLORS: { name: string; value: string }[] = [
  { name: 'Slate Blue', value: '#2f6f9f' },
  { name: 'Forest Teal', value: '#1f7a6e' },
  { name: 'Warm Amber', value: '#b4690e' },
  { name: 'Plum', value: '#7a4b94' },
  { name: 'Terracotta', value: '#b84a39' },
  { name: 'Sage', value: '#4d7c4f' },
  { name: 'Indigo', value: '#3f51b5' },
  { name: 'Graphite', value: '#4b5563' },
];

export const DEFAULT_FILTER_STATE: FilterState = {
  query: '',
  collectionFilter: { kind: 'all' },
  selectedTags: [],
  sourceType: 'all',
  datePreset: 'all',
  dateFrom: '',
  dateTo: '',
  sortBy: 'newest',
};
