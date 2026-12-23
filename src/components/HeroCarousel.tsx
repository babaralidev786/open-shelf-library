import { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
} from 'lucide-react';
import { HERO_SLIDES } from '../data/subjects';
import type { Book } from '../types/library';
import { buildBookPdfUrl, sanitizeFilename } from '../utils/pdfText';

interface HeroCarouselProps {
  books: Book[];
  onExploreCatalog: () => void;
  onOpenBook: (book: Book) => void;
  onTrackDownload: (bookId: string) => void;
}

export function HeroCarousel({
  books,
  onExploreCatalog,
  onOpenBook,
  onTrackDownload,
}: HeroCarouselProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReduced || paused) return;

    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeSlide = HERO_SLIDES[slideIndex];
  const featuredBook =
    books.find((b) => b.id === activeSlide.bookId) ?? books[0];

  const prevSlide = () => {
    setSlideIndex(
      (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
    );
  };

  const nextSlide = () => {
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      aria-label="Featured library showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden rounded-md bg-[#233a30] shadow-sm"
    >
      {/* Background slides */}
      <div className="relative min-h-[410px] sm:min-h-[440px]">
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={slide.imageAlt}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
              idx === slideIndex ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}

        {/* Contrast scrim for crisp 4.5:1+ legibility */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#141b16]/85 via-[#141b16]/60 to-[#141b16]/25"
          aria-hidden="true"
        />

        {/* Editorial copy */}
        <div className="relative z-10 flex min-h-[410px] flex-col justify-between px-6 py-10 sm:min-h-[440px] sm:px-12 sm:py-14">
          <div className="max-w-2xl">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e6d6b8]">
              {activeSlide.eyebrow}
            </p>
            <h1 className="font-editorial text-balance text-4xl font-medium leading-[1.02] tracking-tight text-white sm:text-5xl lg:text-[58px]">
              {activeSlide.title}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/90 sm:text-[15px]">
              {activeSlide.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#355342] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#233a30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Browse the catalog</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {featuredBook && (
                <button
                  type="button"
                  onClick={() => onOpenBook(featuredBook)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-white/30 bg-[#fbfaf6]/95 px-4 py-2.5 text-xs font-semibold text-[#232820] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#355342]" aria-hidden="true" />
                  <span>Spotlight: {featuredBook.title}</span>
                </button>
              )}

              {featuredBook && (
                <>
                  <a
                    href={`https://www.gutenberg.org/ebooks/${featuredBook.gutenberg}.epub3.images`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onTrackDownload(featuredBook.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-white/35 bg-black/25 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>EPUB</span>
                  </a>
                  <a
                    href={buildBookPdfUrl(featuredBook, { download: true })}
                    download={sanitizeFilename(featuredBook.title)}
                    onClick={() => onTrackDownload(featuredBook.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-white/35 bg-black/25 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Slide controls */}
          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/15 pt-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Choose library slide">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.bookId}
                  type="button"
                  role="tab"
                  aria-selected={idx === slideIndex}
                  aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                  onClick={() => setSlideIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-200 ${
                    idx === slideIndex
                      ? 'w-8 bg-[#e6d6b8]'
                      : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous library slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition-colors hover:bg-black/50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next library slide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white transition-colors hover:bg-black/50"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
