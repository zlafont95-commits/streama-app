import axios from "axios";

export interface SearchResult {
  id: string;
  title: string;
  author: string;
  description?: string;
  coverImageUrl?: string;
  publicationYear?: number;
  source: "gutenberg" | "openlibrary";
  sourceId: string;
  sourceUrl: string;
}

const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;
type CacheEntry = { expiresAt: number; value: SearchResult[] };
const searchCache = new Map<string, CacheEntry>();
const inFlightSearches = new Map<string, Promise<SearchResult[]>>();

function normalizeQuery(query: string) {
  return query.trim().replace(/\s+/g, " ").toLowerCase();
}

async function cachedSearch(key: string, fetcher: () => Promise<SearchResult[]>): Promise<SearchResult[]> {
  const cached = searchCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  if (cached) searchCache.delete(key);

  const inFlight = inFlightSearches.get(key);
  if (inFlight) return inFlight;

  const request = fetcher()
    .then((value) => {
      searchCache.set(key, { value, expiresAt: Date.now() + SEARCH_CACHE_TTL_MS });
      return value;
    })
    .finally(() => inFlightSearches.delete(key));

  inFlightSearches.set(key, request);
  return request;
}

export function clearSearchCache() {
  searchCache.clear();
  inFlightSearches.clear();
}

/** Search Project Gutenberg for literature. */
export async function searchGutenberg(query: string, limit: number = 10): Promise<SearchResult[]> {
  const normalizedQuery = normalizeQuery(query);
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  return cachedSearch(`gutenberg:${normalizedQuery}:${safeLimit}`, async () => {
    try {
      const response = await axios.get("https://gutendex.com/books", {
        params: { search: normalizedQuery },
        timeout: 10000,
      });

      return response.data.results.slice(0, safeLimit).map((book: any) => ({
        id: `gutenberg-${book.id}`,
        title: book.title,
        author: book.authors[0]?.name || "Unknown",
        description: book.title,
        coverImageUrl: book.formats["image/jpeg"] || undefined,
        publicationYear: book.birth_year,
        source: "gutenberg" as const,
        sourceId: String(book.id),
        sourceUrl: `https://www.gutenberg.org/ebooks/${book.id}`,
      }));
    } catch (error) {
      console.error("[Gutenberg Search] Error:", error);
      return [];
    }
  });
}

/** Search Open Library for literature. */
export async function searchOpenLibrary(query: string, limit: number = 10): Promise<SearchResult[]> {
  const normalizedQuery = normalizeQuery(query);
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  return cachedSearch(`openlibrary:${normalizedQuery}:${safeLimit}`, async () => {
    try {
      const response = await axios.get("https://openlibrary.org/search.json", {
        params: { q: normalizedQuery, limit: safeLimit },
        timeout: 10000,
      });

      return response.data.docs.map((book: any) => ({
        id: `openlibrary-${book.key}`,
        title: book.title,
        author: book.author_name?.[0] || "Unknown",
        description: book.description || book.title,
        coverImageUrl: book.cover_i
          ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
          : undefined,
        publicationYear: book.first_publish_year,
        source: "openlibrary" as const,
        sourceId: book.key,
        sourceUrl: `https://openlibrary.org${book.key}`,
      }));
    } catch (error) {
      console.error("[OpenLibrary Search] Error:", error);
      return [];
    }
  });
}

/** Aggregate and deduplicate results from multiple sources. */
export async function aggregatedSearch(query: string, limit: number = 20): Promise<SearchResult[]> {
  const normalizedQuery = normalizeQuery(query);
  const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
  return cachedSearch(`aggregate:${normalizedQuery}:${safeLimit}`, async () => {
    const [gutenbergResults, openLibraryResults] = await Promise.all([
      searchGutenberg(normalizedQuery, Math.ceil(safeLimit / 2)),
      searchOpenLibrary(normalizedQuery, Math.ceil(safeLimit / 2)),
    ]);

    const combined = [...gutenbergResults, ...openLibraryResults];
    const seen = new Set<string>();
    const deduplicated = combined.filter((result) => {
      const key = result.title.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return deduplicated.slice(0, safeLimit);
  });
}

/** Fetch full text content from Project Gutenberg. */
export async function fetchGutenbergContent(bookId: string): Promise<string | null> {
  try {
    const response = await axios.get(`https://www.gutenberg.org/cache/epub/${bookId}/pg${bookId}.txt`, { timeout: 30000 });
    return response.data;
  } catch (error) {
    console.error("[Gutenberg Content] Error fetching content:", error);
    return null;
  }
}

/** Fetch book metadata from Open Library. */
export async function fetchOpenLibraryContent(key: string): Promise<string | null> {
  try {
    const response = await axios.get(`https://openlibrary.org${key}.json`, { timeout: 10000 });
    return JSON.stringify(response.data);
  } catch (error) {
    console.error("[OpenLibrary Content] Error fetching content:", error);
    return null;
  }
}
