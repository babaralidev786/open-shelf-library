import type {
  ActivityEntry,
  BookReview,
  ReadingStatus,
  SavedBookEntry,
} from '../types/library';

const KEYS = {
  reader: 'openShelfReader',
  comments: 'openShelfComments',
  saved: 'openShelfSaved',
  activity: 'openShelfActivity',
};

export function getReaderName(): string {
  try {
    let reader = localStorage.getItem(KEYS.reader);
    if (!reader) {
      reader = `Reader ${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      localStorage.setItem(KEYS.reader, reader);
    }
    return reader;
  } catch {
    return 'Guest Reader';
  }
}

export function loadAllReviews(): Record<string, BookReview[]> {
  try {
    const raw = localStorage.getItem(KEYS.comments);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown[]>;
    const normalized: Record<string, BookReview[]> = {};
    for (const [bookId, entries] of Object.entries(parsed)) {
      if (!Array.isArray(entries)) continue;
      normalized[bookId] = entries.map((entry, idx) => {
        if (typeof entry === 'string') {
          return {
            id: `${bookId}-${idx}`,
            text: entry,
            rating: 0,
            authorName: 'Reader',
            createdAt: new Date().toISOString(),
          };
        }
        const obj = entry as Partial<BookReview>;
        return {
          id: obj.id ?? `${bookId}-${idx}`,
          text: String(obj.text ?? ''),
          rating: Number(obj.rating ?? 0),
          authorName: obj.authorName ?? 'Reader',
          createdAt: obj.createdAt ?? new Date().toISOString(),
        };
      });
    }
    return normalized;
  } catch {
    return {};
  }
}

export function addBookReview(
  bookId: string,
  text: string,
  rating: number
): Record<string, BookReview[]> {
  const all = loadAllReviews();
  const nextReview: BookReview = {
    id: `${bookId}-${Date.now()}`,
    text: text.trim(),
    rating,
    authorName: getReaderName(),
    createdAt: new Date().toISOString(),
  };
  const updated: Record<string, BookReview[]> = {
    ...all,
    [bookId]: [nextReview, ...(all[bookId] || [])],
  };
  try {
    localStorage.setItem(KEYS.comments, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function loadSavedBooks(): Record<string, SavedBookEntry> {
  try {
    const raw = localStorage.getItem(KEYS.saved);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SavedBookEntry>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function toggleSavedBook(
  bookId: string,
  status: ReadingStatus = 'want'
): Record<string, SavedBookEntry> {
  const saved = loadSavedBooks();
  const updated = { ...saved };
  if (updated[bookId]) {
    delete updated[bookId];
  } else {
    updated[bookId] = {
      bookId,
      status,
      savedAt: new Date().toISOString(),
    };
  }
  try {
    localStorage.setItem(KEYS.saved, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function updateSavedBookStatus(
  bookId: string,
  status: ReadingStatus
): Record<string, SavedBookEntry> {
  const saved = loadSavedBooks();
  const updated: Record<string, SavedBookEntry> = {
    ...saved,
    [bookId]: {
      bookId,
      status,
      savedAt: saved[bookId]?.savedAt ?? new Date().toISOString(),
    },
  };
  try {
    localStorage.setItem(KEYS.saved, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function loadActivity(): ActivityEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.activity);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordActivity(
  bookId: string,
  action: ActivityEntry['action']
): ActivityEntry[] {
  const current = loadActivity();
  const entry: ActivityEntry = {
    reader: getReaderName(),
    bookId,
    action,
    at: new Date().toISOString(),
  };
  const updated = [entry, ...current].slice(0, 200);
  try {
    localStorage.setItem(KEYS.activity, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}
