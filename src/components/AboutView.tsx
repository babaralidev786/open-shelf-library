import { ArrowRight, BookOpen, Download, Search, ShieldCheck } from 'lucide-react';
import { SUBJECTS, SUBJECT_KEYS } from '../data/subjects';
import { SocialLinks } from './SocialLinks';

interface AboutViewProps {
  booksCount: number;
  languagesCount: number;
  onNavigate: (hash: string) => void;
}

export function AboutView({
  booksCount,
  languagesCount,
  onNavigate,
}: AboutViewProps) {
  return (
    <div className="mx-auto w-full max-w-[1220px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16">
        {/* Left column: editorial statement + stats */}
        <div className="space-y-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#355342]">
              A note from the bookshelves
            </p>
            <h1 className="font-editorial mt-3 text-balance text-4xl font-medium leading-[1.04] tracking-tight text-[#232820] sm:text-5xl">
              Stories belong to everyone.
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#55594f]">
              A calm, uncluttered digital reading room dedicated to enduring
              works of literature, science, history, philosophy, mystery,
              poetry, voyages, and essays.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-y border-[#dcdad0] py-6">
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]">
                Curated Volumes
              </dt>
              <dd className="font-editorial tabular-nums mt-1 text-3xl font-medium text-[#355342]">
                {booksCount}+
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]">
                Subjects
              </dt>
              <dd className="font-editorial tabular-nums mt-1 text-3xl font-medium text-[#355342]">
                {SUBJECT_KEYS.length}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]">
                Formats Supported
              </dt>
              <dd className="font-editorial mt-1 text-2xl font-medium text-[#355342]">
                Online, EPUB &amp; PDF
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#65685e]">
                Original Languages
              </dt>
              <dd className="font-editorial tabular-nums mt-1 text-3xl font-medium text-[#355342]">
                {languagesCount}
              </dd>
            </div>
          </dl>

          <div className="space-y-3">
            <h2 className="font-editorial text-2xl font-medium text-[#232820]">
              Connect with Open Shelf
            </h2>
            <p className="text-xs leading-relaxed text-[#65685e]">
              Discover curated book lists, seasonal reading recommendations, and
              community updates across our channels.
            </p>
            <SocialLinks variant="labeled" surface="light" />
          </div>
        </div>

        {/* Right column: pillars, subjects & edition note */}
        <div className="space-y-8 text-[15px] leading-relaxed text-[#4f534a]">
          <p className="text-base leading-relaxed text-[#232820]">
            Open Shelf is built for curious readers who want to browse great
            books without clutter, sign-up walls, or distractions. Every volume
            features verified cover artwork, historical context, reading-time
            estimates, and instant access to free public-domain editions.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <article className="rounded-sm border border-[#dcdad0] bg-[#fbfaf6] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7ebe3] text-[#355342]">
                <Download className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-editorial mt-3.5 text-xl font-medium text-[#232820]">
                Read online, EPUB &amp; PDF
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#55594f]">
                Open any book to read online via Project Gutenberg, download an
                EPUB edition for e-readers, or generate a formatted PDF copy for
                offline study and printing.
              </p>
            </article>

            <article className="rounded-sm border border-[#dcdad0] bg-[#fbfaf6] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7ebe3] text-[#355342]">
                <Search className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-editorial mt-3.5 text-xl font-medium text-[#232820]">
                Effortless discovery
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#55594f]">
                Search across {booksCount} titles, authors, and topics, then
                filter shelves by historical era, reading length, language, and
                reader rating.
              </p>
            </article>

            <article className="rounded-sm border border-[#dcdad0] bg-[#fbfaf6] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7ebe3] text-[#355342]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-editorial mt-3.5 text-xl font-medium text-[#232820]">
                Your personal shelf
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#55594f]">
                Bookmark books to My Shelf, track whether you want to read, are
                currently reading, or have finished, and keep personal reviews in
                your browser.
              </p>
            </article>

            <article className="rounded-sm border border-[#dcdad0] bg-[#fbfaf6] p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7ebe3] text-[#355342]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <h2 className="font-editorial mt-3.5 text-xl font-medium text-[#232820]">
                Verified public domain
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#55594f]">
                All catalogue editions source from verified Project Gutenberg
                public-domain releases. Open Shelf never hosts unauthorized
                copyrighted files.
              </p>
            </article>
          </div>

          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-editorial text-2xl font-medium text-[#232820]">
                Eight curated subjects
              </h2>
              <a
                href="#/catalog"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#/catalog');
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#355342] hover:underline"
              >
                <span>Browse all</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SUBJECT_KEYS.map((key) => (
                <a
                  key={key}
                  href={`#/subject/${key}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`#/subject/${key}`);
                  }}
                  className="rounded-sm border border-[#dcdad0] bg-[#fbfaf6] px-3.5 py-2.5 transition-colors hover:border-[#355342] hover:bg-white"
                >
                  <span className="font-editorial block text-base font-medium text-[#355342]">
                    {SUBJECTS[key].title}
                  </span>
                  <span className="block text-[11px] text-[#65685e]">
                    {SUBJECTS[key].shortLabel}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-sm border-l-4 border-[#c28d4b] bg-[#fbfaf6] p-5 text-xs leading-relaxed text-[#55594f]">
            <strong className="font-semibold text-[#232820]">
              A note on editions:
            </strong>{' '}
            Open Shelf connects readers with verified public-domain works via
            Project Gutenberg and dynamically formats clean PDF editions from
            those public-domain texts. Share any book directly with friends using
            the share button on its detail card.
          </div>
        </div>
      </div>
    </div>
  );
}
