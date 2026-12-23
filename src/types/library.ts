export type SubjectKey =
  | 'literature'
  | 'science'
  | 'history'
  | 'philosophy'
  | 'mystery'
  | 'poetry'
  | 'adventure'
  | 'essays';

export type CoverTone =
  | 'tone-olive'
  | 'tone-rust'
  | 'tone-blue'
  | 'tone-cream'
  | 'tone-plum'
  | 'tone-ochre'
  | 'tone-teal'
  | 'tone-slate'
  | 'tone-rose';

export interface Book {
  id: string;
  title: string;
  author: string;
  year: string;
  yearNum: number;
  category: SubjectKey;
  tone: CoverTone;
  description: string;
  gutenberg: string;
  cover?: string;
  language: string;
  pages: number;
  rating: number;
  tags: string[];
  featured?: boolean;
}

export interface SubjectInfo {
  key: SubjectKey;
  title: string;
  shortLabel: string;
  description: string;
  accentTone: CoverTone;
}

export type EraFilter =
  | 'all'
  | 'ancient'
  | 'early-modern'
  | 'nineteenth'
  | 'twentieth';

export type LengthFilter = 'all' | 'short' | 'medium' | 'long';

export type SortOption =
  | 'featured'
  | 'title-asc'
  | 'author-asc'
  | 'year-asc'
  | 'year-desc'
  | 'rating-desc'
  | 'pages-asc';

export type ViewMode = 'grid' | 'list';

export interface CatalogFilters {
  query: string;
  subject: SubjectKey | 'all';
  era: EraFilter;
  length: LengthFilter;
  language: string;
  minRating: number;
  savedOnly: boolean;
  sortBy: SortOption;
}

export type ReadingStatus = 'want' | 'reading' | 'finished';

export interface SavedBookEntry {
  bookId: string;
  status: ReadingStatus;
  savedAt: string;
}

export interface BookReview {
  id: string;
  text: string;
  rating: number;
  authorName: string;
  createdAt: string;
}

export interface ActivityEntry {
  reader: string;
  bookId: string;
  action: 'Opened' | 'Read' | 'Downloaded' | 'Commented' | 'Saved';
  at: string;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'catalog'; subject?: SubjectKey | 'all' }
  | { page: 'shelf' }
  | { page: 'about' };
