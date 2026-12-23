interface SocialLinksProps {
  variant?: 'icon-only' | 'labeled';
  surface?: 'dark' | 'light';
}

interface SocialItem {
  name: string;
  href: string;
  brandBg: string;
  handle: string;
  icon: (className: string) => React.ReactNode;
}

const SOCIAL_ITEMS: SocialItem[] = [
  {
    name: 'WhatsApp',
    href: 'https://www.whatsapp.com/',
    brandBg: '#25D366',
    handle: 'Community updates',
    icon: (className) => (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#ffffff"
          d="M12.04 2a9.8 9.8 0 0 0-8.48 14.72L2 22l5.42-1.42A9.95 9.95 0 1 0 12.04 2Zm5.82 14.02c-.25.7-1.48 1.34-2.04 1.42-.52.08-1.19.11-1.92-.12-.44-.14-1-.33-1.72-.65a10.1 10.1 0 0 1-3.15-2.78 11.1 11.1 0 0 1-2.29-3.75c-.24-.42-.02-1.25.18-1.65.19-.38.5-.86.78-1.1.21-.18.31-.3.48-.5.17-.2.08-.38-.04-.53-.12-.15-.54-1.28-.74-1.75-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.15 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.52.1.46-.07 1.48-.61 1.69-1.2.21-.59.21-1.1.15-1.21-.06-.11-.22-.18-.46-.3-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.18-.7-.62-1.17-1.39-1.31-1.63-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78Z"
        />
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/',
    brandBg: '#0A66C2',
    handle: 'Reading foundation',
    icon: (className) => (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#ffffff"
          d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.44 13.02c0-3.04-1.62-4.65-4.1-4.65a3.56 3.56 0 0 0-3.22 1.77V8.5H9.76v11h3.38v-5.77c0-1.52.29-2.99 2.17-2.99 1.85 0 1.88 1.73 1.88 3.09V19.5h3.25v-6.48Z"
        />
      </svg>
    ),
  },
  {
    name: 'Pinterest',
    href: 'https://pin.it/2Po3TZSKB',
    brandBg: '#E60023',
    handle: 'Curated book boards',
    icon: (className) => (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#ffffff"
          d="M12.16 3C7.42 3 4.8 6.45 4.8 9.38c0 1.84.7 3.48 2.2 4.09.24.1.46 0 .54-.27.05-.19.17-.68.22-.88.07-.28.04-.37-.15-.62a3.44 3.44 0 0 1-.64-2.04c0-2.64 1.98-5 5.14-5 2.8 0 4.35 1.71 4.35 4 0 3.01-1.33 5.55-3.31 5.55-1.1 0-1.91-.9-1.65-2.01.31-1.33.92-2.76.92-3.72 0-.86-.46-1.58-1.41-1.58-1.12 0-2.02 1.16-2.02 2.71 0 .99.33 1.66.33 1.66l-1.35 5.7c-.4 1.7-.06 3.78-.03 4 .02.12.18.15.25.06.11-.14 1.47-1.82 1.94-3.5.13-.49.75-2.95.75-2.95a3.57 3.57 0 0 0 3.03 1.52c4 0 6.7-3.64 6.7-8.52C19.73 5.49 16.81 3 12.16 3Z"
        />
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: 'https://github.com/',
    brandBg: '#181717',
    handle: 'Open source library',
    icon: (className) => (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path
          fill="#ffffff"
          d="M12 2.5a9.5 9.5 0 0 0-3 18.51c.48.09.65-.2.65-.45v-1.78c-2.64.57-3.2-1.12-3.2-1.12-.43-1.1-1.06-1.4-1.06-1.4-.86-.59.07-.58.07-.58.95.07 1.45.98 1.45.98.85 1.45 2.23 1.03 2.77.79.09-.61.33-1.03.6-1.27-2.11-.24-4.32-1.05-4.32-4.69 0-1.04.37-1.89.98-2.55-.1-.24-.42-1.21.09-2.51 0 0 .8-.26 2.61.97a9.1 9.1 0 0 1 4.76 0c1.81-1.23 2.61-.97 2.61-.97.51 1.3.19 2.27.09 2.51.61.66.98 1.51.98 2.55 0 3.65-2.22 4.45-4.34 4.68.34.3.65.87.65 1.77v2.62c0 .25.17.55.66.45A9.5 9.5 0 0 0 12 2.5Z"
        />
      </svg>
    ),
  },
];

export function SocialLinks({
  variant = 'icon-only',
  surface = 'dark',
}: SocialLinksProps) {
  if (variant === 'labeled') {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SOCIAL_ITEMS.map((item) => (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.name}
            className={`group flex items-center gap-3.5 rounded-sm border p-3.5 transition-all duration-150 hover:-translate-y-0.5 ${
              surface === 'light'
                ? 'border-[#dcdad0] bg-[#fbfaf6] hover:border-[#849587] hover:bg-white'
                : 'border-white/15 bg-white/5 hover:bg-white/10'
            }`}
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-xs transition-transform duration-150 group-hover:scale-105"
              style={{ backgroundColor: item.brandBg }}
            >
              {item.icon('h-5 w-5')}
            </span>
            <span className="min-w-0">
              <span
                className={`block text-sm font-semibold ${
                  surface === 'light' ? 'text-[#232820]' : 'text-white'
                }`}
              >
                {item.name}
              </span>
              <span
                className={`block text-xs ${
                  surface === 'light' ? 'text-[#65685e]' : 'text-white/70'
                }`}
              >
                {item.handle}
              </span>
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {SOCIAL_ITEMS.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.name}
          title={item.name}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 shadow-xs transition-transform duration-150 hover:-translate-y-0.5 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          style={{ backgroundColor: item.brandBg }}
        >
          {item.icon('h-5 w-5')}
        </a>
      ))}
    </div>
  );
}
