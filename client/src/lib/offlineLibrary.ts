export interface OfflineBook {
  bookId: number;
  title: string;
  author?: string | null;
  content: string;
  savedAt: string;
}

const STORAGE_KEY = "literature-storyteller-offline-books";

export function offlineBookKey(bookId: number) {
  return `literature-storyteller:book:${bookId}`;
}

function readOfflineBooks(): OfflineBook[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOfflineBook(book: Omit<OfflineBook, "savedAt">): OfflineBook {
  const next = { ...book, savedAt: new Date().toISOString() };
  const books = readOfflineBooks().filter((entry) => entry.bookId !== book.bookId);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([next, ...books]));
  return next;
}

export function getOfflineBook(bookId: number): OfflineBook | undefined {
  return readOfflineBooks().find((entry) => entry.bookId === bookId);
}

export function removeOfflineBook(bookId: number) {
  const books = readOfflineBooks().filter((entry) => entry.bookId !== bookId);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}
