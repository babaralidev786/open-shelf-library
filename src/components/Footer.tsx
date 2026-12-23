import { SUBJECTS, SUBJECT_KEYS } from '../data/subjects';
import { SocialLinks } from './SocialLinks';

interface FooterProps {
  onNavigate: (hash: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 bg-[#233a30] text-[#f6f2e9]" id="contact">
      <div className="mx-auto grid w-full max-w-[1220px] grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div className="flex flex-col justify-between gap-4">
          <div>
            <div className="font-editorial text-2xl font-medium">
              open<span className="text-[#d3b37e]">shelf</span>
            </div>
            <p className="mt-1.5 text-xs text-white/70">
              A little more room to read.
            </p>
          </div>
          <p className="text-xs text-white/60">Made for readers, everywhere.</p>
        </div>

        <div>
          <h2 className="mb-3 font-sans text-xs font-bold uppercase tracking-wider text-white/90">
            Explore Subjects
          </h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs">
            <a
              href="#/home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/home');
              }}
              className="text-white/80 hover:text-white hover:underline"
            >
              Home
            </a>
            <a
              href="#/catalog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/catalog');
              }}
              className="text-white/80 hover:text-white hover:underline"
            >
              Full Catalog
            </a>
            <a
              href="#/shelf"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/shelf');
              }}
              className="text-white/80 hover:text-white hover:underline"
            >
              My Shelf
            </a>
            <a
              href="#/about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/about');
              }}
              className="text-white/80 hover:text-white hover:underline"
            >
              About Us
            </a>
            {SUBJECT_KEYS.map((key) => (
              <a
                key={key}
                href={`#/subject/${key}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`#/subject/${key}`);
                }}
                className="text-white/80 hover:text-white hover:underline"
              >
                {SUBJECTS[key].title}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-editorial text-xl font-medium">Connect With Us</h2>
          <p className="text-xs leading-relaxed text-white/75">
            Follow our reading boards, community shelves, and open-source library
            updates.
          </p>
          <div className="mt-1">
            <SocialLinks variant="icon-only" surface="dark" />
          </div>
        </div>
      </div>
    </footer>
  );
}
