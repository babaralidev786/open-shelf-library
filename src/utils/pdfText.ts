export interface BookPdfLinkInput {
  gutenberg: string;
  title: string;
  author: string;
  year: string;
  language: string;
  description: string;
  category: string;
}

export function sanitizeFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `${slug || 'open-shelf-book'}.pdf`;
}

export function stripGutenbergBoilerplate(rawText: string): string {
  const normalized = rawText.replace(/\r\n?/g, '\n');

  const startMatch = normalized.match(
    /\*\*\*\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i
  );
  const afterStart = startMatch
    ? normalized.slice((startMatch.index ?? 0) + startMatch[0].length)
    : normalized;

  const endMatch = afterStart.match(
    /\*\*\*\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*\*\*/i
  );
  const body = endMatch
    ? afterStart.slice(0, endMatch.index)
    : afterStart;

  return body.replace(/\n{4,}/g, '\n\n\n').trim();
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  mdash: '—',
  ndash: '–',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
};

function decodeHtmlEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi,
    (match, entity: string) => {
      const lower = entity.toLowerCase();
      if (lower in NAMED_ENTITIES) {
        return NAMED_ENTITIES[lower];
      }
      if (lower.startsWith('#x')) {
        const code = Number.parseInt(lower.slice(2), 16);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      if (lower.startsWith('#')) {
        const code = Number.parseInt(lower.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : match;
      }
      return match;
    }
  );
}

export function extractTextFromGutenbergHtml(html: string): string {
  const withoutHead = html
    .replace(/<head\b[\s\S]*?<\/head>/gi, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ');

  const withLineBreaks = withoutHead
    .replace(/<\/(p|div|h1|h2|h3|h4|h5|h6|li|blockquote|tr|section)>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  const decoded = decodeHtmlEntities(withLineBreaks)
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return stripGutenbergBoilerplate(decoded);
}

export function buildBookPdfUrl(
  book: BookPdfLinkInput,
  options?: { download?: boolean }
): string {
  const params = new URLSearchParams({
    title: book.title,
    author: book.author,
    year: book.year,
    language: book.language,
    subject: book.category,
    description: book.description,
  });
  if (options?.download) {
    params.set('download', '1');
  }
  return `/api/books/${encodeURIComponent(book.gutenberg)}/pdf?${params.toString()}`;
}
