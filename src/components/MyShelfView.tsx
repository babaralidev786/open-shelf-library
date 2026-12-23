import { useState } from 'react';
import { BookOpen, Trash2 } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type {
  ActivityEntry,
  Book,
  ReadingStatus,
  SavedBookEntry,
} from '../types/library';
import { estimateReadingTime } from '../utils/catalogFilter';
import { BookCover } from './BookCover';

interface MyShelfViewProps {
  books: Book[];
  savedMap: Record<string, SavedBookEntry>;
  activity: ActivityEntry[];
  onOpenBook: (book: Book) => void;
  onToggleSave: (bookId: string) => void;
  onUpdateStatus: (bookId: string, status: ReadingStatus) => void;
  onExploreCatalog: () => void;
}

const STATUS_LABELS: Record<ReadingStatus, string> = {
  want: 'Want to read',
  reading: 'Currently reading',
  finished: 'Finished',
};

export function MyShelfView({
  books,
  savedMap,
  activity,
  onOpenBook,
  onToggleSave,
  onUpdateStatus,
  onExploreCatalog,
}: MyShelfViewProps) {
  const [statusFilter, setStatusFilter] = useState<ReadingStatus | 'all'>('all');

  const bookById = new Map(books.map((b) => [b.id, b]));
  const savedList = Object.values(savedMap)
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .map((entry) => ({
      entry,
      book: bookById.get(entry.bookId),
    }))
    .filter((item): item is { entry: SavedBookEntry; book: Book } =>
      Boolean(item.book)
    );

  const visibleSaved =
    statusFilter === 'all'
      ? savedList
      : savedList.filter((item) => item.entry.status === statusFilter);

  const counts = {
    all: savedList.length,
    want: savedList.filter((i) => i.entry.status === 'want').length,
    reading: savedList.filter((i) => i.entry.status === 'reading').length,
    finished: savedList.filter((i) => i.entry.status === 'finished').length,
  };

  return (
    <div className="mx-auto w-full max-w-[1220px] px-4 py-10 sm:px-6 sm:py-14">
      <div className="border-b border-[#dcdad0] pb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
          Personal Reading List
        </p>
        <h1 className="font-editorial mt-2 text-4xl font-medium tracking-tight text-[#232820] sm:text-5xl">
          My Shelf
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#65685e]">
          Keep track of books you want to read, what is currently open beside
          your desk, and classics you have finished. Everything stays saved in
          your browser.
        </p>

        {/* Status Filter Tabs */}
        <div
          className="mt-6 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter saved books by reading status"
        >
          {(
            [
              ['all', `All saved (${counts.all})`],
              ['want', `Want to read (${counts.want})`],
              ['reading', `Currently reading (${counts.reading})`],
              ['finished', `Finished (${counts.finished})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              aria-pressed={statusFilter === key}
              className={`min-h-[38px] rounded-sm border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === key
                  ? 'border-[#355342] bg-[#355342] text-white'
                  : 'border-[#dcdad0] bg-[#fbfaf6] text-[#55594f] hover:border-[#849587] hover:text-[#232820]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Saved Books */}
      <section className="mt-8" aria-label="Saved books">
        {visibleSaved.length === 0 ? (
          <div className="rounded-md border border-[#dcdad0] bg-[#fbfaf6] px-6 py-14 text-center">
            <BookOpen
              className="mx-auto h-8 w-8 text-[#355342]/70"
              aria-hidden="true"
            />
            <h2 className="font-editorial mt-3 text-2xl font-medium text-[#232820]">
              {savedList.length === 0
                ? 'Your shelf is waiting for its first book'
                : `No books marked as "${STATUS_LABELS[statusFilter as ReadingStatus]}"`}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#65685e]">
              {savedList.length === 0
                ? 'Explore the catalog and click the bookmark icon or "Save to Shelf" on any title to build your reading list.'
                : 'Switch tabs above or add more titles from the library catalog.'}
            </p>
            <button
              type="button"
              onClick={onExploreCatalog}
              className="mt-6 inline-flex min-h-[42px] items-center rounded-sm bg-[#355342] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#233a30]"
            >
              Browse the catalog
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#dcdad0] rounded-md border border-[#dcdad0] bg-[#fbfaf6]">
            {visibleSaved.map(({ book, entry }) => (
              <article
                key={book.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    aria-label={`Open ${book.title}`}
                    className="shrink-0"
                  >
                    <BookCover book={book} size="sm" />
                  </button>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#355342]">
                      {SUBJECTS[book.category].title} · {book.year} ·{' '}
                      {estimateReadingTime(book.pages)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenBook(book)}
                      className="mt-1 text-left"
                    >
                      <h3 className="font-editorial text-lg font-medium text-[#232820] hover:text-[#355342]">
                        {book.title}{' '}
                        <span className="font-sans text-xs font-normal text-[#65685e]">
                          by {book.author}
                        </span>
                      </h3>
                    </button>
                    <p className="mt-1 line-clamp-2 max-w-2xl text-xs text-[#55594f]">
                      {book.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:pl-4">
                  <select
                    value={entry.status}
                    onChange={(e) =>
                      onUpdateStatus(book.id, e.target.value as ReadingStatus)
                    }
                    aria-label={`Reading status for ${book.title}`}
                    className="h-9 rounded-sm border border-[#dcdad0] bg-white px-2.5 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
                  >
                    <option value="want">Want to read</option>
                    <option value="reading">Currently reading</option>
                    <option value="finished">Finished</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onOpenBook(book)}
                    className="inline-flex h-9 items-center rounded-sm bg-[#355342] px-3 text-xs font-semibold text-white hover:bg-[#233a30]"
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleSave(book.id)}
                    aria-label={`Remove ${book.title} from My Shelf`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#dcdad0] bg-white text-[#65685e] transition-colors hover:border-[#8e3b3b] hover:text-[#8e3b3b]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Recent Reading Activity */}
      {activity.length > 0 && (
        <section className="mt-12" aria-labelledby="recentActivityHeading">
          <h2
            id="recentActivityHeading"
            className="font-editorial text-2xl font-medium text-[#232820]"
          >
            Recent reading activity
          </h2>
          <div className="mt-4 divide-y divide-[#dcdad0] rounded-md border border-[#dcdad0] bg-[#fbfaf6]">
            {activity.slice(0, 8).map((item, idx) => {
              const book = bookById.get(item.bookId);
              if (!book) return null;
              return (
                <div
                  key={`${item.bookId}-${item.at}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#355342]">
                      {item.action}
                    </span>{' '}
                    <button
                      type="button"
                      onClick={() => onOpenBook(book)}
                      className="font-medium text-[#232820] hover:underline"
                    >
                      {book.title}
                    </button>{' '}
                    <span className="text-[#65685e]">by {book.author}</span>
                  </div>
                  <span className="tabular-nums text-[#77796f]">
                    {new Date(item.at).toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
