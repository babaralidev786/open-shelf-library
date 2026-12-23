import { useState, useEffect, useRef } from 'react';
import { Menu, Search, X } from 'lucide-react';
import type { AppRoute } from '../types/library';

interface HeaderProps {
  activeRoute: AppRoute;
  searchQuery: string;
  savedCount: number;
  totalBooks: number;
  onNavigate: (hash: string) => void;
  onQuickSearch: (query: string) => void;
}

export function Header({
  activeRoute,
  searchQuery,
  savedCount,
  totalBooks,
  onNavigate,
  onQuickSearch,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const navItems: { label: string; hash: string; isActive: boolean }[] = [
    { label: 'Home', hash: '#/home', isActive: activeRoute.page === 'home' },
    {
      label: 'Catalog',
      hash: '#/catalog',
      isActive: activeRoute.page === 'catalog',
    },
    {
      label: savedCount > 0 ? `My Shelf (${savedCount})` : 'My Shelf',
      hash: '#/shelf',
      isActive: activeRoute.page === 'shelf',
    },
    { label: 'About', hash: '#/about', isActive: activeRoute.page === 'about' },
  ];

  const handleNavClick = (hash: string) => {
    setMenuOpen(false);
    onNavigate(hash);
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-30 border-b border-[#232820]/10 bg-[#f4f1ea]/95 backdrop-blur-md"
    >
      <div className="mx-auto flex min-h-[68px] w-full max-w-[1220px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand mark */}
        <a
          href="#/home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#/home');
          }}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#355342]"
          aria-label="Open Shelf home"
        >
          {!logoError ? (
            <img
              src="/assets/aistudio/images_b5abc431.jpg"
              alt="Open Shelf Reading Foundation"
              onError={() => setLogoError(true)}
              className="h-12 w-auto object-contain mix-blend-multiply sm:h-13"
            />
          ) : (
            <span className="font-editorial text-xl font-bold tracking-tight text-[#232820]">
              open<span className="text-[#b88342]">shelf</span>
            </span>
          )}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          id="mainNav"
          aria-label="Main navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navItems.map((item) => (
            <a
              key={item.hash}
              href={item.hash}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(item.hash);
              }}
              className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#355342] ${
                item.isActive
                  ? 'border-[#355342] text-[#355342]'
                  : 'border-transparent text-[#55594f] hover:border-[#355342]/40 hover:text-[#232820]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Quick catalog search + mobile menu trigger */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="relative w-[170px] sm:w-[230px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#65685e]"
              aria-hidden="true"
            />
            <input
              id="headerSearchInput"
              type="search"
              value={searchQuery}
              onChange={(e) => onQuickSearch(e.target.value)}
              placeholder={`Search ${totalBooks} books...`}
              aria-label="Quick search books"
              className="h-9 w-full rounded-full border border-[#dcdad0] bg-[#fbfaf6] pl-8 pr-7 text-xs text-[#232820] placeholder-[#77796f] outline-none transition-colors focus:border-[#355342] focus:bg-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onQuickSearch('')}
                aria-label="Clear quick search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#65685e] hover:text-[#232820]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobileNavDrawer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dcdad0] bg-[#fbfaf6] text-[#355342] transition-colors hover:bg-[#e7ebe3] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobileNavDrawer"
          aria-label="Mobile navigation"
          className="border-t border-[#dcdad0] bg-[#fbfaf6] px-4 py-2 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#dcdad0]/60">
            {navItems.map((item) => (
              <a
                key={item.hash}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.hash);
                }}
                className={`py-3 text-sm font-medium ${
                  item.isActive ? 'text-[#355342]' : 'text-[#232820]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
