import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Download,
  ExternalLink,
  FileText,
  Share2,
  X,
} from 'lucide-react';
import { READER_REVIEWS, SUBJECTS } from '../data/subjects';
import type {
  Book,
  BookReview,
  ReadingStatus,
  SavedBookEntry,
} from '../types/library';
import { estimateReadingTime, getEffectiveRating } from '../utils/catalogFilter';
import { buildBookPdfUrl, sanitizeFilename } from '../utils/pdfText';
import { BookCover } from './BookCover';

interface BookModalProps {
  book: Book | null;
  savedEntry?: SavedBookEntry;
  reviews: BookReview[];
  allReviewsMap: Record<string, BookReview[]>;
  onClose: () => void;
  onToggleSave: (bookId: string) => void;
  onUpdateStatus: (bookId: string, status: ReadingStatus) => void;
  onAddReview: (bookId: string, text: string, rating: number) => void;
  onTrackAction: (
    bookId: string,
    action: 'Read' | 'Downloaded' | 'Commented'
  ) => void;
}

export function BookModal({
  book,
  savedEntry,
  reviews,
  allReviewsMap,
  onClose,
  onToggleSave,
  onUpdateStatus,
  onAddReview,
  onTrackAction,
}: BookModalProps) {
  const [commentText, setCommentText] = useState('');
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [notice, setNotice] = useState('');
  const [commentStatus, setCommentStatus] = useState(
    'Your review is saved in this browser.'
  );
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!book) return;
    setCommentText('');
    setSelectedRating(0);
    setHoverRating(0);
    setNotice('');
    setCommentStatus('Your review is saved in this browser.');
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [book, onClose]);

  if (!book) return null;

  const subjectInfo = SUBJECTS[book.category];
  const effectiveRating = getEffectiveRating(book, allReviewsMap);
  const sampleReviews = READER_REVIEWS[book.category] ?? [];
  const readUrl = `https://www.gutenberg.org/ebooks/${book.gutenberg}`;
  const epubUrl = `https://www.gutenberg.org/ebooks/${book.gutenberg}.epub3.images`;
  const pdfUrl = buildBookPdfUrl(book, { download: true });
  const pdfFilename = sanitizeFilename(book.title);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/book/${book.id}`;
    const shareData = {
      title: `${book.title} — Open Shelf`,
      text: `Discover ${book.title} by ${book.author} on Open Shelf.`,
      url: shareUrl,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setNotice('Sharing was unavailable. You can copy the link from your browser.');
        }
      }
      return;
    }
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setNotice('Direct book link copied to clipboard.');
        return;
      } catch {
        // Fallback notice below
      }
    }
    setNotice('Copy the page link from your browser address bar to share this book.');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) {
      setCommentStatus('Please enter a short comment before posting.');
      return;
    }
    onAddReview(book.id, trimmed, selectedRating);
    onTrackAction(book.id, 'Commented');
    setCommentText('');
    setSelectedRating(0);
    setCommentStatus('Comment posted and saved.');
  };

  return (
    <div
      id="bookModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181d18]/65 p-3 backdrop-blur-xs sm:p-6"
    >
      <div className="relative max-h-[92vh] w-full max-w-[760px] overflow-y-auto rounded-md bg-[#fbfaf6] p-6 shadow-2xl sm:p-9">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close book details"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#eeece4] text-[#232820] transition-colors hover:bg-[#dcdad0]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Top layout: Cover + Book Info */}
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-[200px_1fr] sm:items-start">
          <div className="mx-auto w-[165px] sm:w-full">
            <BookCover book={book} size="lg" decorative={false} />
          </div>

          <div className="pr-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#355342]">
              {subjectInfo.title}
            </p>
            <h2
              id="modalTitle"
              className="font-editorial mt-2 text-2xl font-medium leading-tight text-[#232820] sm:text-3xl"
            >
              {book.title}
            </h2>
            <p className="mt-1.5 text-sm text-[#65685e]">by {book.author}</p>

            <p className="mt-4 text-sm leading-relaxed text-[#484c44]">
              {book.description}
            </p>

            {/* Unboxed Metadata Row */}
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-[#dcdad0] py-4 sm:grid-cols-4">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#65685e]">
                  Published
                </dt>
                <dd className="tabular-nums mt-0.5 text-xs font-semibold text-[#232820]">
                  {book.year}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#65685e]">
                  Language
                </dt>
                <dd className="mt-0.5 text-xs font-semibold text-[#232820]">
                  {book.language}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#65685e]">
                  Length
                </dt>
                <dd className="tabular-nums mt-0.5 text-xs font-semibold text-[#232820]">
                  {book.pages} pp ({estimateReadingTime(book.pages)})
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#65685e]">
                  Rating
                </dt>
                <dd className="tabular-nums mt-0.5 text-xs font-semibold text-[#a47738]">
                  ★ {effectiveRating.toFixed(1)} / 5
                </dd>
              </div>
            </dl>

            {/* Keywords (clean inline text) */}
            {book.tags.length > 0 && (
              <p className="mt-3 text-xs text-[#65685e]">
                <span className="font-semibold text-[#232820]">Topics:</span>{' '}
                {book.tags.join(' · ')}
              </p>
            )}

            {/* Primary Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={readUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackAction(book.id, 'Read')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm bg-[#355342] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#233a30]"
              >
                <span>Read online</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <a
                href={epubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onTrackAction(book.id, 'Downloaded')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#355342] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#355342] transition-colors hover:bg-[#e7ebe3]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download EPUB</span>
              </a>

              <a
                href={pdfUrl}
                download={pdfFilename}
                onClick={() => onTrackAction(book.id, 'Downloaded')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#355342] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#355342] transition-colors hover:bg-[#e7ebe3]"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </a>

              <button
                type="button"
                onClick={() => onToggleSave(book.id)}
                aria-pressed={Boolean(savedEntry)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border px-3 py-2 text-xs font-semibold transition-colors ${
                  savedEntry
                    ? 'border-[#355342] bg-[#e7ebe3] text-[#233a30]'
                    : 'border-[#dcdad0] bg-white text-[#232820] hover:bg-[#eeece4]'
                }`}
              >
                {savedEntry ? (
                  <>
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save to Shelf</span>
                  </>
                )}
              </button>

              {savedEntry && (
                <label className="inline-flex items-center gap-1.5 text-xs">
                  <span className="sr-only">Reading status</span>
                  <select
                    value={savedEntry.status}
                    onChange={(e) =>
                      onUpdateStatus(book.id, e.target.value as ReadingStatus)
                    }
                    aria-label="Reading status"
                    className="h-[38px] rounded-sm border border-[#dcdad0] bg-white px-2.5 text-xs font-medium text-[#232820] outline-none focus:border-[#355342]"
                  >
                    <option value="want">Want to read</option>
                    <option value="reading">Currently reading</option>
                    <option value="finished">Finished</option>
                  </select>
                </label>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-sm border border-[#dcdad0] bg-white px-3 py-2 text-xs font-medium text-[#232820] transition-colors hover:bg-[#eeece4]"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Share</span>
              </button>
            </div>

            {notice && (
              <p className="mt-2.5 text-xs font-medium text-[#355342]" aria-live="polite">
                {notice}
              </p>
            )}
          </div>
        </div>

        {/* Reviews & Reader Comments */}
        <section
          className="mt-7 border-t border-[#dcdad0] pt-6"
          aria-labelledby="reviewsHeading"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3
              id="reviewsHeading"
              className="font-editorial text-xl font-medium text-[#232820]"
            >
              Reader notes & reviews
            </h3>
            <span className="text-xs text-[#65685e]">
              Editorial highlights & your local reviews
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-sm border border-[#355342]/20 bg-white p-3.5"
              >
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#355342]">
                    {rev.authorName}
                  </span>
                  {rev.rating > 0 && (
                    <span
                      className="tracking-wider text-[#a47738]"
                      aria-label={`${rev.rating} out of 5 stars`}
                    >
                      {'★'.repeat(rev.rating)}
                      {'☆'.repeat(5 - rev.rating)}
                    </span>
                  )}
                </div>
                <p className="font-editorial text-sm leading-relaxed text-[#232820]">
                  {rev.text}
                </p>
              </article>
            ))}

            {sampleReviews.map((note, idx) => (
              <article key={idx} className="rounded-sm bg-[#eeece4] p-3.5">
                <div
                  className="mb-1.5 text-xs tracking-wider text-[#a47738]"
                  aria-label="5 out of 5 stars"
                >
                  ★★★★★
                </div>
                <p className="font-editorial text-sm leading-relaxed text-[#484c44]">
                  {note}
                </p>
              </article>
            ))}
          </div>

          <form
            onSubmit={handleSubmitReview}
            className="mt-5 rounded-sm border border-[#dcdad0] bg-[#f5f3ec] p-4"
          >
            <label
              htmlFor="modalCommentInput"
              className="block text-xs font-semibold text-[#232820]"
            >
              Add your review
            </label>
            <textarea
              id="modalCommentInput"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
              placeholder="Share what stood out to you in this book..."
              required
              className="mt-2 min-h-[74px] w-full resize-y rounded-sm border border-[#dcdad0] bg-white px-3 py-2 text-sm text-[#232820] outline-none focus:border-[#355342]"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#232820]">
                  Rate:
                </span>
                <div
                  className="flex items-center gap-0.5"
                  role="group"
                  aria-label="Rate this book from 1 to 5 stars"
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active =
                      hoverRating > 0
                        ? star <= hoverRating
                        : star <= selectedRating;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setSelectedRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                        aria-pressed={selectedRating === star}
                        className={`flex h-8 w-8 items-center justify-center text-xl transition-colors ${
                          active ? 'text-[#a47738]' : 'text-[#c2c0b6]'
                        }`}
                      >
                        ★
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[11px] text-[#65685e]" aria-live="polite">
                  {commentStatus}
                </span>
                <button
                  type="submit"
                  className="inline-flex min-h-[38px] items-center rounded-sm bg-[#355342] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#233a30]"
                >
                  Post review
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
