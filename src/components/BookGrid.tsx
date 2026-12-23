import { useState, useEffect } from 'react';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type { Book, BookReview, ViewMode } from '../types/library';
import { estimateReadingTime, getEffectiveRating } from '../utils/catalogFilter';
import { BookCover } from './BookCover';

interface BookGridProps {
  books: Book[];
  viewMode: ViewMode;
  savedIds: Set<string>;
  userReviews: Record<string, BookReview[]>;
  emptyMessage?: string;
  pageSize?: number;
  enablePagination?: boolean;
  onOpenBook: (book: Book) => void;
  onToggleSave: (bookId: string) => void;
  onResetFilters?: () => void;
}

export function BookGrid({
  books,
  viewMode,
  savedIds,
  userReviews,
  emptyMessage = 'No books match your current filters. Try clearing a filter or searching another author.',
  pageSize = 24,
  enablePagination = true,
  onOpenBook,
  onToggleSave,
  onResetFilters,
}: BookGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  // Reset to page 1 whenever filtered list length changes
  useEffect(() => {
    setCurrentPage(1);
  }, [books.length]);

  if (books.length === 0) {
    return (
      <div className="rounded-md border border-[#dcdad0] bg-[#fbfaf6] px-6 py-14 text-center">
        <p className="font-editorial text-xl text-[#232820]">
          No books found on this shelf
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[#65685e]">
          {emptyMessage}
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 inline-flex min-h-[40px] items-center rounded-sm bg-[#355342] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#233a30]"
          >
            Reset all filters
          </button>
        )}
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(books.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleBooks =
    !enablePagination || showAll
      ? books
      : books.slice((safePage - 1) * pageSize, safePage * pageSize);

  const startIndex = !enablePagination || showAll ? 1 : (safePage - 1) * pageSize + 1;
  const endIndex =
    !enablePagination || showAll
      ? books.length
      : Math.min(safePage * pageSize, books.length);

  return (
    <div>
      {viewMode === 'grid' ? (
        <div
          className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-9"
          data-testid="book-grid"
        >
          {visibleBooks.map((book) => {
            const isSaved = savedIds.has(book.id);
            const rating = getEffectiveRating(book, userReviews);
            const subjectTitle = SUBJECTS[book.category]?.title ?? book.category;

            return (
              <article key={book.id} className="group relative flex flex-col">
                <button
                  type="button"
                  onClick={() => onOpenBook(book)}
                  aria-label={`Open ${book.title} by ${book.author}`}
                  className="flex flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#355342]"
                >
                  <div className="w-full transition-transform duration-200 group-hover:-translate-y-1">
                    <BookCover book={book} size="md" />
                  </div>

                  <div className="mt-3 flex flex-1 flex-col">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#355342]">
                      <span>{subjectTitle}</span>
                    </div>
                    <h3 className="font-editorial mt-1 line-clamp-2 text-[17px] font-medium leading-snug text-[#232820] group-hover:text-[#355342]">
                      {book.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#65685e]">
                      {book.author}
                    </p>
                    <p className="tabular-nums mt-1.5 text-[11px] text-[#77796f]">
                      {book.year} · ★ {rating.toFixed(1)} · {book.pages} pp
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(book.id)}
                  aria-label={
                    isSaved
                      ? `Remove ${book.title} from My Shelf`
                      : `Save ${book.title} to My Shelf`
                  }
                  aria-pressed={isSaved}
                  title={isSaved ? 'Saved in My Shelf' : 'Save to My Shelf'}
                  className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border shadow-xs transition-colors ${
                    isSaved
                      ? 'border-[#355342] bg-[#355342] text-white'
                      : 'border-white/50 bg-[#fbfaf6]/90 text-[#232820] opacity-90 hover:bg-white sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div
          className="divide-y divide-[#dcdad0] rounded-md border border-[#dcdad0] bg-[#fbfaf6]"
          data-testid="book-list"
        >
          {visibleBooks.map((book) => {
            const isSaved = savedIds.has(book.id);
            const rating = getEffectiveRating(book, userReviews);
            const subjectTitle = SUBJECTS[book.category]?.title ?? book.category;

            return (
              <article
                key={book.id}
                className="flex flex-col gap-4 p-4 transition-colors hover:bg-[#f5f3ec] sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    aria-label={`Open ${book.title} by ${book.author}`}
                    className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#355342]"
                  >
                    <BookCover book={book} size="sm" />
                  </button>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-[#65685e]">
                      <span className="font-semibold uppercase tracking-wider text-[#355342]">
                        {subjectTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{book.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{book.language}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {book.pages} pages ({estimateReadingTime(book.pages)})
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-semibold text-[#a47738]">
                        ★ {rating.toFixed(1)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenBook(book)}
                      className="mt-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#355342]"
                    >
                      <h3 className="font-editorial text-lg font-medium text-[#232820] hover:text-[#355342]">
                        {book.title}{' '}
                        <span className="font-sans text-xs font-normal text-[#65685e]">
                          by {book.author}
                        </span>
                      </h3>
                    </button>

                    <p className="mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#55594f]">
                      {book.description}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:pl-4">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    className="inline-flex min-h-[38px] items-center rounded-sm bg-[#355342] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#233a30]"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(book.id)}
                    aria-pressed={isSaved}
                    aria-label={
                      isSaved
                        ? `Remove ${book.title} from My Shelf`
                        : `Save ${book.title} to My Shelf`
                    }
                    className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSaved
                        ? 'border-[#355342] bg-[#e7ebe3] text-[#233a30]'
                        : 'border-[#dcdad0] bg-white text-[#232820] hover:bg-[#eeece4]'
                    }`}
                  >
                    {isSaved ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Saved</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Save</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {enablePagination && books.length > pageSize && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#dcdad0] pt-5">
          <p className="tabular-nums text-xs text-[#65685e]">
            Showing {startIndex}–{endIndex} of {books.length} books
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {!showAll && totalPages > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  aria-label="Previous page"
                  className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#dcdad0] bg-[#fbfaf6] px-3 text-xs font-medium text-[#232820] transition-colors hover:bg-[#e7ebe3] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <span className="tabular-nums px-2 text-xs font-medium text-[#55594f]">
                  Page {safePage} of {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage === totalPages}
                  aria-label="Next page"
                  className="inline-flex h-9 items-center gap-1 rounded-sm border border-[#dcdad0] bg-[#fbfaf6] px-3 text-xs font-medium text-[#232820] transition-colors hover:bg-[#e7ebe3] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setShowAll((prev) => !prev);
                setCurrentPage(1);
              }}
              className="inline-flex h-9 items-center rounded-sm border border-[#dcdad0] bg-white px-3 text-xs font-semibold text-[#355342] transition-colors hover:bg-[#e7ebe3]"
            >
              {showAll ? `Paginate (${pageSize} per page)` : `Show all ${books.length}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
