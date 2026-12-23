import { useState } from 'react';
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { SUBJECTS, SUBJECT_KEYS } from '../data/subjects';
import type {
  Book,
  CatalogFilters,
  EraFilter,
  LengthFilter,
  SortOption,
  SubjectKey,
  ViewMode,
} from '../types/library';
import { countActiveFilters } from '../utils/catalogFilter';

interface AdvancedFilterBarProps {
  books: Book[];
  filteredCount: number;
  filters: CatalogFilters;
  languages: string[];
  viewMode: ViewMode;
  savedCount: number;
  defaultExpanded?: boolean;
  onChangeFilters: (next: CatalogFilters) => void;
  onResetFilters: () => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onSurpriseMe: () => void;
}

const ERA_LABELS: Record<EraFilter, string> = {
  all: 'All eras',
  ancient: 'Ancient (before 500 CE)',
  'early-modern': '500 – 1800',
  nineteenth: '19th Century (1801–1900)',
  twentieth: 'Early 20th Century (1901+)',
};

const LENGTH_LABELS: Record<LengthFilter, string> = {
  all: 'Any length',
  short: 'Short (< 160 pages)',
  medium: 'Medium (160–380 pages)',
  long: 'Long (380+ pages)',
};

export function AdvancedFilterBar({
  books,
  filteredCount,
  filters,
  languages,
  viewMode,
  savedCount,
  defaultExpanded = true,
  onChangeFilters,
  onResetFilters,
  onChangeViewMode,
  onSurpriseMe,
}: AdvancedFilterBarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const activeCount = countActiveFilters(filters);

  const updateField = <K extends keyof CatalogFilters>(
    key: K,
    value: CatalogFilters[K]
  ) => {
    onChangeFilters({ ...filters, [key]: value });
  };

  const subjectCounts: Record<string, number> = { all: books.length };
  for (const book of books) {
    subjectCounts[book.category] = (subjectCounts[book.category] ?? 0) + 1;
  }

  return (
    <section
      aria-label="Search and filter catalog"
      className="rounded-md border border-[#dcdad0] bg-[#fbfaf6] p-4 sm:p-6"
    >
      {/* Row 1: Unified search + toolbar controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <label htmlFor="catalogSearchInput" className="sr-only">
            Search books by title, author, topic, or year
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#65685e]"
            aria-hidden="true"
          />
          <input
            id="catalogSearchInput"
            type="search"
            value={filters.query}
            onChange={(e) => updateField('query', e.target.value)}
            placeholder="Search by title, author, subject, keyword, or year..."
            className="h-11 w-full rounded-sm border border-[#dcdad0] bg-white pl-10 pr-10 text-sm text-[#232820] placeholder-[#77796f] outline-none transition-colors focus:border-[#355342]"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => updateField('query', '')}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#65685e] hover:bg-[#eeece4] hover:text-[#232820]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            aria-controls="advancedFilterPanel"
            className={`inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border px-4 text-xs font-semibold transition-colors ${
              expanded || activeCount > 0
                ? 'border-[#355342] bg-[#e7ebe3] text-[#233a30]'
                : 'border-[#dcdad0] bg-white text-[#232820] hover:bg-[#eeece4]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="tabular-nums font-bold text-[#355342]">
                ({activeCount})
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onSurpriseMe}
            disabled={filteredCount === 0}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-sm border border-[#dcdad0] bg-white px-4 text-xs font-semibold text-[#232820] transition-colors hover:bg-[#eeece4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Shuffle className="h-3.5 w-3.5 text-[#355342]" aria-hidden="true" />
            <span>Surprise me</span>
          </button>

          {/* Grid / List segmented switch */}
          <div
            className="inline-flex h-11 items-center rounded-sm border border-[#dcdad0] bg-[#eeece4] p-1"
            role="group"
            aria-label="View layout"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
              className={`inline-flex h-9 items-center gap-1.5 rounded-xs px-3 text-xs font-medium transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-[#232820] shadow-xs'
                  : 'text-[#65685e] hover:text-[#232820]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Grid</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('list')}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
              className={`inline-flex h-9 items-center gap-1.5 rounded-xs px-3 text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-[#232820] shadow-xs'
                  : 'text-[#65685e] hover:text-[#232820]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">List</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Subject filter tabs */}
      <div
        className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#dcdad0]/70 pt-4"
        role="group"
        aria-label="Filter by subject"
      >
        <button
          type="button"
          onClick={() => updateField('subject', 'all')}
          aria-pressed={filters.subject === 'all'}
          className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
            filters.subject === 'all'
              ? 'border-[#355342] bg-[#355342] text-white'
              : 'border-[#dcdad0] bg-white text-[#55594f] hover:border-[#849587] hover:text-[#232820]'
          }`}
        >
          All subjects{' '}
          <span className="tabular-nums opacity-80">({subjectCounts.all})</span>
        </button>

        {SUBJECT_KEYS.map((key: SubjectKey) => {
          const active = filters.subject === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => updateField('subject', key)}
              aria-pressed={active}
              className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#355342] bg-[#355342] text-white'
                  : 'border-[#dcdad0] bg-white text-[#55594f] hover:border-[#849587] hover:text-[#232820]'
              }`}
            >
              {SUBJECTS[key].title}{' '}
              <span className="tabular-nums opacity-80">
                ({subjectCounts[key] ?? 0})
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Collapsible Advanced Filter Controls */}
      {expanded && (
        <div
          id="advancedFilterPanel"
          className="mt-4 grid grid-cols-1 gap-3 border-t border-[#dcdad0]/70 pt-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          {/* Era */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="eraFilter"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]"
            >
              Time Period
            </label>
            <select
              id="eraFilter"
              value={filters.era}
              onChange={(e) => updateField('era', e.target.value as EraFilter)}
              className="h-10 rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
            >
              {Object.entries(ERA_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Reading Length */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="lengthFilter"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]"
            >
              Book Length
            </label>
            <select
              id="lengthFilter"
              value={filters.length}
              onChange={(e) =>
                updateField('length', e.target.value as LengthFilter)
              }
              className="h-10 rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
            >
              {Object.entries(LENGTH_LABELS).map(([val, label]) => (
                <option key={val} value={val}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Original Language */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="languageFilter"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]"
            >
              Original Language
            </label>
            <select
              id="languageFilter"
              value={filters.language}
              onChange={(e) => updateField('language', e.target.value)}
              className="h-10 rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
            >
              <option value="all">All languages</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* Minimum Rating */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="ratingFilter"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]"
            >
              Reader Rating
            </label>
            <select
              id="ratingFilter"
              value={String(filters.minRating)}
              onChange={(e) =>
                updateField('minRating', Number(e.target.value))
              }
              className="h-10 rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
            >
              <option value="0">Any rating</option>
              <option value="4.5">4.5 stars & up</option>
              <option value="4.7">4.7 stars & up</option>
              <option value="4.8">4.8 stars & up</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="sortFilter"
              className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]"
            >
              Sort Results
            </label>
            <select
              id="sortFilter"
              value={filters.sortBy}
              onChange={(e) =>
                updateField('sortBy', e.target.value as SortOption)
              }
              className="h-10 rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
            >
              <option value="featured">Curated highlights</option>
              <option value="rating-desc">Highest rated</option>
              <option value="title-asc">Title (A – Z)</option>
              <option value="author-asc">Author (A – Z)</option>
              <option value="year-asc">Year (Oldest first)</option>
              <option value="year-desc">Year (Newest first)</option>
              <option value="pages-asc">Shortest read first</option>
            </select>
          </div>
        </div>
      )}

      {/* Row 4: Active summary & Saved-only toggle */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#dcdad0]/70 pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span
            className="tabular-nums font-semibold text-[#232820]"
            data-testid="catalog-result-count"
          >
            Showing {filteredCount} {filteredCount === 1 ? 'book' : 'books'}
          </span>

          <label className="inline-flex cursor-pointer items-center gap-2 text-[#55594f] select-none">
            <input
              type="checkbox"
              checked={filters.savedOnly}
              onChange={(e) => updateField('savedOnly', e.target.checked)}
              className="h-4 w-4 rounded-xs accent-[#355342]"
            />
            <span>
              Saved in My Shelf{' '}
              <span className="tabular-nums text-[#65685e]">({savedCount})</span>
            </span>
          </label>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 font-semibold text-[#355342] hover:text-[#233a30] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset all filters</span>
          </button>
        )}
      </div>
    </section>
  );
}
