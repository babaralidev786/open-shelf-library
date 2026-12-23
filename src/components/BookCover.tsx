import { useEffect, useState } from 'react';
import type { Book } from '../types/library';
import { SUBJECTS } from '../data/subjects';

interface BookCoverProps {
  book: Book;
  size?: 'sm' | 'md' | 'lg';
  decorative?: boolean;
}

export function BookCover({
  book,
  size = 'md',
  decorative = true,
}: BookCoverProps) {
  const coverUrl =
    book.cover ||
    (book.gutenberg
      ? `https://www.gutenberg.org/cache/epub/${book.gutenberg}/pg${book.gutenberg}.cover.medium.jpg`
      : '');

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    setLoadedUrl(null);
    setFailedUrl(null);
  }, [coverUrl]);

  const showRealCover =
    Boolean(coverUrl) && loadedUrl === coverUrl && failedUrl !== coverUrl;

  const subjectLabel = SUBJECTS[book.category]?.title ?? book.category;
  const isLongTitle = book.title.length > 34;

  const sizeStyles = {
    sm: {
      container: 'w-16 aspect-[0.72] p-2 rounded-[2px_5px_5px_2px]',
      inset: 'inset-[4px_4px_4px_7px]',
      kicker: 'hidden',
      title: 'text-[9px] leading-[1.1]',
      author: 'hidden',
      year: 'hidden',
    },
    md: {
      container: 'w-full aspect-[0.72] p-4 rounded-[2px_6px_6px_2px]',
      inset: 'inset-[9px_9px_9px_14px]',
      kicker: 'text-[8px] tracking-[0.18em] mb-2.5',
      title: isLongTitle
        ? 'text-[15px] sm:text-[16px] leading-[1.12]'
        : 'text-[18px] sm:text-[20px] leading-[1.08]',
      author: 'text-[9px] tracking-[0.14em] mt-3',
      year: 'text-[8px] tracking-[0.14em] mt-1 opacity-70',
    },
    lg: {
      container:
        'w-full max-w-[230px] aspect-[0.72] p-5 rounded-[3px_8px_8px_3px]',
      inset: 'inset-[11px_11px_11px_16px]',
      kicker: 'text-[9px] tracking-[0.2em] mb-3',
      title: isLongTitle
        ? 'text-[19px] leading-[1.12]'
        : 'text-[23px] leading-[1.08]',
      author: 'text-[10px] tracking-[0.14em] mt-4',
      year: 'text-[9px] tracking-[0.14em] mt-1.5 opacity-75',
    },
  }[size];

  return (
    <div
      className={`cover-${book.tone} relative flex select-none flex-col items-center justify-center overflow-hidden text-center text-[#fff8e9] shadow-[3px_5px_14px_rgba(35,40,32,0.18),inset_5px_0_6px_rgba(0,0,0,0.18)] ${sizeStyles.container}`}
      aria-hidden={decorative ? 'true' : undefined}
    >
      {/* Cloth-bound typographic fallback layer (visible until real cover loads or if it fails) */}
      <div className="book-linen-texture pointer-events-none absolute inset-0" />
      <div
        className={`pointer-events-none absolute border border-[#fff8e9]/35 ${sizeStyles.inset}`}
      />
      <div className="relative z-10 flex flex-col items-center px-2">
        <span
          className={`font-medium uppercase text-[#fff8e9]/80 ${sizeStyles.kicker}`}
        >
          {subjectLabel}
        </span>
        <span
          className={`font-editorial font-medium tracking-tight text-[#fff8e9] break-words ${sizeStyles.title}`}
        >
          {book.title}
        </span>
        <span className={`uppercase text-[#fff8e9]/85 ${sizeStyles.author}`}>
          {book.author}
        </span>
        <span className={`tabular-nums text-[#fff8e9]/75 ${sizeStyles.year}`}>
          {book.year}
        </span>
      </div>

      {/* Real Project Gutenberg book page cover artwork */}
      {coverUrl && failedUrl !== coverUrl && (
        <img
          src={coverUrl}
          alt={decorative ? '' : `Cover of ${book.title} by ${book.author}`}
          loading={size === 'lg' ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) {
              setLoadedUrl(coverUrl);
            } else {
              setFailedUrl(coverUrl);
            }
          }}
          onError={() => setFailedUrl(coverUrl)}
          className={`absolute inset-0 z-10 h-full w-full object-cover transition-opacity duration-200 ${
            showRealCover ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle physical book spine shadow */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[8px] bg-gradient-to-r from-black/30 via-black/10 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 left-[7px] z-20 w-px bg-white/15"
        aria-hidden="true"
      />
    </div>
  );
}
