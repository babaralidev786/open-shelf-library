import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AdvancedFilterBar } from './components/AdvancedFilterBar';
import { BookGrid } from './components/BookGrid';
import { BookModal } from './components/BookModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { MyShelfView } from './components/MyShelfView';
import { BOOKS } from './data/books';
import { SUBJECTS, SUBJECT_KEYS } from './data/subjects';
import type {
  ActivityEntry,
  AppRoute,
  Book,
  BookReview,
  CatalogFilters,
  ReadingStatus,
  SavedBookEntry,
  SubjectKey,
  ViewMode,
} from './types/library';
import {
  DEFAULT_FILTERS,
  filterAndSortBooks,
  getUniqueLanguages,
} from './utils/catalogFilter';
import {
  addBookReview,
  loadActivity,
  loadAllReviews,
  loadSavedBooks,
  recordActivity,
  toggleSavedBook,
  updateSavedBookStatus,
} from './utils/storage';

function parseHashRoute(hashValue: string): {
  route: AppRoute;
  bookId: string | null;
} {
  const cleaned = (hashValue || '#/home').replace(/^#\/?/, '');
  const [segment, param] = cleaned.split('/');

  if (segment === 'about') {
    return { route: { page: 'about' }, bookId: null };
  }
  if (segment === 'shelf') {
    return { route: { page: 'shelf' }, bookId: null };
  }
  if (segment === 'catalog') {
    return { route: { page: 'catalog', subject: 'all' }, bookId: null };
  }
  if (segment === 'subject') {
    if (param && param in SUBJECTS) {
      return {
        route: { page: 'catalog', subject: param as SubjectKey },
        bookId: null,
      };
    }
    return { route: { page: 'catalog', subject: 'all' }, bookId: null };
  }
  if (segment === 'book' && param) {
    return { route: { page: 'catalog', subject: 'all' }, bookId: param };
  }
  return { route: { page: 'home' }, bookId: null };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    const initial = parseHashRoute(window.location.hash);
    return initial.route;
  });
  const [filters, setFilters] = useState<CatalogFilters>(() => {
    const initial = parseHashRoute(window.location.hash);
    if (initial.route.page === 'catalog' && initial.route.subject) {
      return { ...DEFAULT_FILTERS, subject: initial.route.subject };
    }
    return DEFAULT_FILTERS;
  });
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [activeBook, setActiveBook] = useState<Book | null>(() => {
    const initial = parseHashRoute(window.location.hash);
    if (initial.bookId) {
      return BOOKS.find((b) => b.id === initial.bookId) ?? null;
    }
    return null;
  });

  const [savedMap, setSavedMap] = useState<Record<string, SavedBookEntry>>(() =>
    loadSavedBooks()
  );
  const [reviewsMap, setReviewsMap] = useState<Record<string, BookReview[]>>(
    () => loadAllReviews()
  );
  const [activity, setActivity] = useState<ActivityEntry[]>(() =>
    loadActivity()
  );

  const savedIds = useMemo(() => new Set(Object.keys(savedMap)), [savedMap]);
  const languages = useMemo(() => getUniqueLanguages(BOOKS), []);
  const authorCount = useMemo(
    () => new Set(BOOKS.map((b) => b.author)).size,
    []
  );

  const filteredBooks = useMemo(
    () => filterAndSortBooks(BOOKS, filters, savedIds, reviewsMap),
    [filters, savedIds, reviewsMap]
  );

  const featuredHighlights = useMemo(
    () => BOOKS.filter((b) => b.featured).slice(0, 10),
    []
  );

  const syncFromHash = useCallback(() => {
    const parsed = parseHashRoute(window.location.hash);
    setRoute(parsed.route);
    if (parsed.route.page === 'catalog' && parsed.route.subject) {
      const targetSubject = parsed.route.subject;
      setFilters((prev) => ({
        ...prev,
        subject: targetSubject,
      }));
    }
    if (parsed.bookId) {
      const found = BOOKS.find((b) => b.id === parsed.bookId);
      if (found) setActiveBook(found);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, [syncFromHash]);

  const navigate = useCallback((hash: string) => {
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      const parsed = parseHashRoute(hash);
      setRoute(parsed.route);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleQuickSearch = useCallback(
    (query: string) => {
      setFilters((prev) => ({ ...prev, query }));
      if (query.trim() && route.page !== 'catalog' && route.page !== 'home') {
        setRoute({ page: 'catalog', subject: 'all' });
        window.location.hash = '#/catalog';
      }
    },
    [route.page]
  );

  const handleOpenBook = useCallback((book: Book) => {
    setActiveBook(book);
    setActivity(recordActivity(book.id, 'Opened'));
  }, []);

  const handleCloseBook = useCallback(() => {
    setActiveBook(null);
    if (window.location.hash.startsWith('#/book/')) {
      window.location.hash = '#/catalog';
    }
  }, []);

  const handleToggleSave = useCallback((bookId: string) => {
    setSavedMap((prev) => {
      const wasSaved = Boolean(prev[bookId]);
      const next = toggleSavedBook(bookId);
      if (!wasSaved) {
        setActivity(recordActivity(bookId, 'Saved'));
      }
      return next;
    });
  }, []);

  const handleUpdateStatus = useCallback(
    (bookId: string, status: ReadingStatus) => {
      setSavedMap(updateSavedBookStatus(bookId, status));
    },
    []
  );

  const handleAddReview = useCallback(
    (bookId: string, text: string, rating: number) => {
      setReviewsMap(addBookReview(bookId, text, rating));
    },
    []
  );

  const handleTrackAction = useCallback(
    (bookId: string, action: 'Read' | 'Downloaded' | 'Commented') => {
      setActivity(recordActivity(bookId, action));
    },
    []
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    if (route.page === 'catalog') {
      window.location.hash = '#/catalog';
    }
  }, [route.page]);

  const handleSurpriseMe = useCallback(() => {
    if (filteredBooks.length === 0) return;
    const pool = filteredBooks;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    handleOpenBook(pick);
  }, [filteredBooks, handleOpenBook]);

  const activeSubjectMeta =
    filters.subject !== 'all' ? SUBJECTS[filters.subject] : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#eeece4] text-[#232820]">
      <Header
        activeRoute={route}
        searchQuery={filters.query}
        savedCount={savedIds.size}
        totalBooks={BOOKS.length}
        onNavigate={navigate}
        onQuickSearch={handleQuickSearch}
      />

      <main className="flex-1">
        {route.page === 'home' && (
          <div className="mx-auto w-full max-w-[1220px] px-4 pt-6 sm:px-6 sm:pt-8">
            <HeroCarousel
              books={BOOKS}
              onExploreCatalog={() => navigate('#/catalog')}
              onOpenBook={handleOpenBook}
              onTrackDownload={(bookId) =>
                handleTrackAction(bookId, 'Downloaded')
              }
            />

            {/* Stats overview strip */}
            <section
              aria-label="Library overview"
              className="grid grid-cols-2 gap-4 border-b border-[#dcdad0] px-2 py-6 sm:grid-cols-5 sm:px-6"
            >
              <div className="flex items-baseline gap-2">
                <strong className="font-editorial tabular-nums text-2xl font-medium text-[#355342]">
                  {SUBJECT_KEYS.length}
                </strong>
                <span className="text-xs text-[#65685e]">subjects</span>
              </div>
              <div className="flex items-baseline gap-2">
                <strong
                  className="font-editorial tabular-nums text-2xl font-medium text-[#355342]"
                  data-testid="stat-book-count"
                >
                  {BOOKS.length}
                </strong>
                <span className="text-xs text-[#65685e]">classic books</span>
              </div>
              <div className="flex items-baseline gap-2">
                <strong className="font-editorial tabular-nums text-2xl font-medium text-[#355342]">
                  {authorCount}
                </strong>
                <span className="text-xs text-[#65685e]">authors</span>
              </div>
              <div className="flex items-baseline gap-2">
                <strong className="font-editorial tabular-nums text-2xl font-medium text-[#355342]">
                  {BOOKS.length}
                </strong>
                <span className="text-xs text-[#65685e]">EPUB &amp; PDF editions</span>
              </div>
              <div className="col-span-2 flex items-baseline gap-2 sm:col-span-1">
                <strong className="font-editorial tabular-nums text-2xl font-medium text-[#355342]">
                  {languages.length}
                </strong>
                <span className="text-xs text-[#65685e]">
                  original languages
                </span>
              </div>
            </section>

            {/* Browse by Subject */}
            <section className="pt-12" aria-labelledby="subjectsHeading">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
                    Pick a path
                  </p>
                  <h2
                    id="subjectsHeading"
                    className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#232820] sm:text-4xl"
                  >
                    Browse by subject
                  </h2>
                </div>
                <a
                  href="#/catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    setFilters(DEFAULT_FILTERS);
                    navigate('#/catalog');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355342] hover:underline"
                >
                  <span>Full catalog ({BOOKS.length})</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {SUBJECT_KEYS.map((key) => {
                  const info = SUBJECTS[key];
                  const count = BOOKS.filter((b) => b.category === key).length;
                  return (
                    <a
                      key={key}
                      href={`#/subject/${key}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`#/subject/${key}`);
                      }}
                      className="group flex min-h-[112px] flex-col justify-between rounded-sm border border-[#dcdad0] bg-[#fbfaf6] p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#849587] hover:bg-white"
                    >
                      <div>
                        <span className="font-editorial text-xl font-medium text-[#355342] group-hover:text-[#233a30]">
                          {info.title}
                        </span>
                        <p className="mt-0.5 text-[11px] text-[#65685e]">
                          {info.shortLabel}
                        </p>
                      </div>
                      <span className="tabular-nums mt-3 text-[11px] font-medium text-[#55594f]">
                        {count} books →
                      </span>
                    </a>
                  );
                })}
              </div>
            </section>

            {/* Interactive Full Catalog Explorer right on Home */}
            <section
              id="homeCatalogSection"
              className="pt-14"
              aria-labelledby="catalogHeading"
            >
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
                    Search & filter the collection
                  </p>
                  <h2
                    id="catalogHeading"
                    className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#232820] sm:text-4xl"
                  >
                    Explore all books
                  </h2>
                </div>
                <a
                  href="#/catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('#/catalog');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355342] hover:underline"
                >
                  <span>Open dedicated catalog view</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <AdvancedFilterBar
                books={BOOKS}
                filteredCount={filteredBooks.length}
                filters={filters}
                languages={languages}
                viewMode={viewMode}
                savedCount={savedIds.size}
                defaultExpanded={false}
                onChangeFilters={setFilters}
                onResetFilters={handleResetFilters}
                onChangeViewMode={setViewMode}
                onSurpriseMe={handleSurpriseMe}
              />

              <div className="mt-7">
                <BookGrid
                  books={filteredBooks}
                  viewMode={viewMode}
                  savedIds={savedIds}
                  userReviews={reviewsMap}
                  pageSize={20}
                  onOpenBook={handleOpenBook}
                  onToggleSave={handleToggleSave}
                  onResetFilters={handleResetFilters}
                />
              </div>
            </section>

            {/* Curated Highlights */}
            <section className="pt-16" aria-labelledby="featuredHeading">
              <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
                    A good place to start
                  </p>
                  <h2
                    id="featuredHeading"
                    className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#232820] sm:text-4xl"
                  >
                    Curated highlights
                  </h2>
                </div>
                <a
                  href="#/catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('#/catalog');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355342] hover:underline"
                >
                  <span>Browse the shelves</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <BookGrid
                books={featuredHighlights}
                viewMode="grid"
                savedIds={savedIds}
                userReviews={reviewsMap}
                enablePagination={false}
                onOpenBook={handleOpenBook}
                onToggleSave={handleToggleSave}
              />
            </section>

            {/* Editorial Note */}
            <section
              className="mt-16 border-t border-[#dcdad0] pt-12"
              aria-labelledby="homeAboutHeading"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
                    A note from the bookshelves
                  </p>
                  <h2
                    id="homeAboutHeading"
                    className="font-editorial mt-1.5 text-3xl font-medium tracking-tight text-[#232820]"
                  >
                    Stories belong to everyone.
                  </h2>
                </div>
                <a
                  href="#/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('#/about');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#355342] hover:underline"
                >
                  <span>More about us</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#55594f]">
                Open Shelf gathers timeless public-domain literature, science,
                history, philosophy, mystery, poetry, voyages, and essays in one
                uncluttered reading room. Open any volume to read online or
                download an EPUB or PDF edition via Project Gutenberg.
              </p>
            </section>
          </div>
        )}

        {route.page === 'catalog' && (
          <div className="mx-auto w-full max-w-[1220px] px-4 py-10 sm:px-6 sm:py-12">
            <div className="mb-8 border-b border-[#dcdad0] pb-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
                The Open Shelf Collection
              </p>
              <h1 className="font-editorial mt-2 text-4xl font-medium tracking-tight text-[#232820] sm:text-5xl">
                {activeSubjectMeta ? activeSubjectMeta.title : 'Full Catalog'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#65685e]">
                {activeSubjectMeta
                  ? activeSubjectMeta.description
                  : `Browse all ${BOOKS.length} curated classic books across eight subjects. Narrow the shelves by era, reading length, language, or rating.`}
              </p>
            </div>

            <AdvancedFilterBar
              books={BOOKS}
              filteredCount={filteredBooks.length}
              filters={filters}
              languages={languages}
              viewMode={viewMode}
              savedCount={savedIds.size}
              defaultExpanded={true}
              onChangeFilters={setFilters}
              onResetFilters={handleResetFilters}
              onChangeViewMode={setViewMode}
              onSurpriseMe={handleSurpriseMe}
            />

            <div className="mt-8">
              <BookGrid
                books={filteredBooks}
                viewMode={viewMode}
                savedIds={savedIds}
                userReviews={reviewsMap}
                pageSize={24}
                onOpenBook={handleOpenBook}
                onToggleSave={handleToggleSave}
                onResetFilters={handleResetFilters}
              />
            </div>
          </div>
        )}

        {route.page === 'shelf' && (
          <MyShelfView
            books={BOOKS}
            savedMap={savedMap}
            activity={activity}
            onOpenBook={handleOpenBook}
            onToggleSave={handleToggleSave}
            onUpdateStatus={handleUpdateStatus}
            onExploreCatalog={() => navigate('#/catalog')}
          />
        )}

        {route.page === 'about' && (
          <AboutView
            booksCount={BOOKS.length}
            languagesCount={languages.length}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <BookModal
        book={activeBook}
        savedEntry={activeBook ? savedMap[activeBook.id] : undefined}
        reviews={activeBook ? reviewsMap[activeBook.id] ?? [] : []}
        allReviewsMap={reviewsMap}
        onClose={handleCloseBook}
        onToggleSave={handleToggleSave}
        onUpdateStatus={handleUpdateStatus}
        onAddReview={handleAddReview}
        onTrackAction={handleTrackAction}
      />
    </div>
  );
}
