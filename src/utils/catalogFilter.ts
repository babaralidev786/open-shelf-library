import { SUBJECTS } from '../data/subjects';
import type {
  Book,
  BookReview,
  CatalogFilters,
  EraFilter,
  LengthFilter,
} from '../types/library';

export const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  subject: 'all',
  era: 'all',
  length: 'all',
  language: 'all',
  minRating: 0,
  savedOnly: false,
  sortBy: 'featured',
};

export function matchesEra(yearNum: number, era: EraFilter): boolean {
  switch (era) {
    case 'all':
      return true;
    case 'ancient':
      return yearNum < 500;
    case 'early-modern':
      return yearNum >= 500 && yearNum <= 1800;
    case 'nineteenth':
      return yearNum > 1800 && yearNum <= 1900;
    case 'twentieth':
      return yearNum > 1900;
  }
}

export function matchesLength(pages: number, length: LengthFilter): boolean {
  switch (length) {
    case 'all':
      return true;
    case 'short':
      return pages < 160;
    case 'medium':
      return pages >= 160 && pages <= 380;
    case 'long':
      return pages > 380;
  }
}

export function estimateReadingTime(pages: number): string {
  const hours = Math.max(1, Math.round(pages / 40));
  return hours === 1 ? '~1 hr read' : `~${hours} hrs read`;
}

export function getEffectiveRating(
  book: Book,
  userReviews: Record<string, BookReview[]>
): number {
  const reviews = userReviews[book.id] || [];
  const rated = reviews.filter((r) => r.rating > 0);
  if (rated.length === 0) return book.rating;
  // Blend curated base rating (weighted as 4 readers) with local user ratings
  const baseWeight = 4;
  const totalSum =
    book.rating * baseWeight + rated.reduce((sum, r) => sum + r.rating, 0);
  return Math.round((totalSum / (baseWeight + rated.length)) * 10) / 10;
}

export function filterAndSortBooks(
  books: Book[],
  filters: CatalogFilters,
  savedBookIds: Set<string>,
  userReviews: Record<string, BookReview[]> = {}
): Book[] {
  const needle = filters.query.trim().toLowerCase();

  const filtered = books.filter((book) => {
    if (filters.subject !== 'all' && book.category !== filters.subject) {
      return false;
    }
    if (!matchesEra(book.yearNum, filters.era)) {
      return false;
    }
    if (!matchesLength(book.pages, filters.length)) {
      return false;
    }
    if (filters.language !== 'all' && book.language !== filters.language) {
      return false;
    }
    if (filters.savedOnly && !savedBookIds.has(book.id)) {
      return false;
    }
    if (filters.minRating > 0) {
      const effective = getEffectiveRating(book, userReviews);
      if (effective < filters.minRating) return false;
    }
    if (needle) {
      const subjectTitle = SUBJECTS[book.category]?.title ?? book.category;
      const haystack = [
        book.title,
        book.author,
        book.year,
        book.description,
        book.language,
        subjectTitle,
        ...book.tags,
      ]
        .join(' ')
        .toLowerCase();
      // Support multi-word queries where every token must appear
      const tokens = needle.split(/\s+/).filter(Boolean);
      if (!tokens.every((token) => haystack.includes(token))) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sortBy) {
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'author-asc':
        return a.author.localeCompare(b.author) || a.title.localeCompare(b.title);
      case 'year-asc':
        return a.yearNum - b.yearNum || a.title.localeCompare(b.title);
      case 'year-desc':
        return b.yearNum - a.yearNum || a.title.localeCompare(b.title);
      case 'rating-desc': {
        const diff =
          getEffectiveRating(b, userReviews) - getEffectiveRating(a, userReviews);
        return diff !== 0 ? diff : a.title.localeCompare(b.title);
      }
      case 'pages-asc':
        return a.pages - b.pages || a.title.localeCompare(b.title);
      case 'featured':
      default: {
        const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
        if (featDiff !== 0) return featDiff;
        return b.rating - a.rating || a.title.localeCompare(b.title);
      }
    }
  });

  return sorted;
}

export function getUniqueLanguages(books: Book[]): string[] {
  const counts = new Map<string, number>();
  for (const book of books) {
    counts.set(book.language, (counts.get(book.language) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([lang]) => lang);
}

export function countActiveFilters(filters: CatalogFilters): number {
  let count = 0;
  if (filters.query.trim()) count++;
  if (filters.subject !== 'all') count++;
  if (filters.era !== 'all') count++;
  if (filters.length !== 'all') count++;
  if (filters.language !== 'all') count++;
  if (filters.minRating > 0) count++;
  if (filters.savedOnly) count++;
  return count;
}
