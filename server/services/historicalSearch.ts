import axios from "axios";
import { invokeLLM } from "../_core/llm";

export interface HistoricalSearchResult {
  id: string;
  title: string;
  author?: string;
  description: string;
  contentType:
    | "article"
    | "biography"
    | "timeline"
    | "document"
    | "speech"
    | "historical_fiction";
  period: string;
  startYear?: number;
  endYear?: number;
  location?: string;
  source: string;
  sourceUrl: string;
  coverImageUrl?: string;
  relevanceScore: number;
}

/**
 * Search for historical content from Project Gutenberg
 */
export async function searchGutenbergHistorical(
  query: string,
  limit: number = 10
): Promise<HistoricalSearchResult[]> {
  try {
    const response = await axios.get("https://gutendex.com/books", {
      params: {
        search: query,
      },
      timeout: 10000,
    });

    const results: HistoricalSearchResult[] = [];

    if (response.data.results) {
      for (const book of response.data.results.slice(0, limit)) {
        // Filter for historical content
        const isHistorical = isHistoricalBook(book.title, book.cover_image);

        if (isHistorical) {
          results.push({
            id: `gutenberg-${book.id}`,
            title: book.title,
            author: book.authors?.[0]?.name,
            description: `A historical work from Project Gutenberg. ${book.title}`,
            contentType: detectContentType(book.title),
            period: extractPeriod(book.title),
            source: "gutenberg",
            sourceUrl: `https://www.gutenberg.org/ebooks/${book.id}`,
            coverImageUrl: book.cover_image,
            relevanceScore: 0.8,
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error("[Gutenberg Historical Search] Error:", error);
    return [];
  }
}

/**
 * Search for historical content from Open Library
 */
export async function searchOpenLibraryHistorical(
  query: string,
  limit: number = 10
): Promise<HistoricalSearchResult[]> {
  try {
    const response = await axios.get("https://openlibrary.org/search.json", {
      params: {
        q: query,
        limit,
        has_fulltext: true,
      },
      timeout: 10000,
    });

    const results: HistoricalSearchResult[] = [];

    if (response.data.docs) {
      for (const doc of response.data.docs) {
        if (isHistoricalBook(doc.title, doc.cover_i)) {
          results.push({
            id: `openlibrary-${doc.key}`,
            title: doc.title,
            author: doc.author_name?.[0],
            description: doc.description || `Historical work: ${doc.title}`,
            contentType: detectContentType(doc.title),
            period: extractPeriod(doc.title),
            startYear: doc.first_publish_year,
            source: "openlibrary",
            sourceUrl: `https://openlibrary.org${doc.key}`,
            coverImageUrl: doc.cover_i
              ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
              : undefined,
            relevanceScore: (doc.ratings_average || 0) / 5,
          });
        }
      }
    }

    return results;
  } catch (error) {
    console.error("[OpenLibrary Historical Search] Error:", error);
    return [];
  }
}

/**
 * Search for historical content using AI-powered analysis
 */
export async function searchHistoricalWithAI(
  query: string
): Promise<{
  period: string;
  location: string;
  contentTypes: string[];
  historicalFigures: string[];
}> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a historical research AI. Analyze the search query and extract historical context.",
        },
        {
          role: "user",
          content: `Analyze this historical search query and extract: period (e.g., "Medieval Europe"), location, relevant content types (article, biography, timeline, document, speech, historical_fiction), and historical figures. Query: "${query}"\n\nRespond in JSON format: {"period": "...", "location": "...", "contentTypes": [...], "historicalFigures": [...]}`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "historical_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              period: { type: "string" },
              location: { type: "string" },
              contentTypes: { type: "array", items: { type: "string" } },
              historicalFigures: { type: "array", items: { type: "string" } },
            },
            required: ["period", "location", "contentTypes", "historicalFigures"],
            additionalProperties: false,
          },
        },
      },
    });

    if (response.choices[0]?.message.content) {
      const content = response.choices[0].message.content;
      const parsed =
        typeof content === "string" ? JSON.parse(content) : content;
      return parsed;
    }

    return {
      period: "Unknown",
      location: "Unknown",
      contentTypes: ["article"],
      historicalFigures: [],
    };
  } catch (error) {
    console.error("[Historical AI Search] Error:", error);
    return {
      period: "Unknown",
      location: "Unknown",
      contentTypes: ["article"],
      historicalFigures: [],
    };
  }
}

/**
 * Aggregate historical search results from multiple sources
 */
export async function searchHistoricalContent(
  query: string,
  limit: number = 20
): Promise<HistoricalSearchResult[]> {
  try {
    // Search multiple sources in parallel
    const [gutenbergResults, openLibraryResults] = await Promise.all([
      searchGutenbergHistorical(query, limit / 2),
      searchOpenLibraryHistorical(query, limit / 2),
    ]);

    // Combine and deduplicate results
    const allResults = [...gutenbergResults, ...openLibraryResults];
    const uniqueResults = deduplicateResults(allResults);

    // Sort by relevance score
    return uniqueResults.sort((a, b) => b.relevanceScore - a.relevanceScore);
  } catch (error) {
    console.error("[Historical Content Search] Error:", error);
    return [];
  }
}

/**
 * Check if a book is historical in nature
 */
function isHistoricalBook(title: string, coverImage?: string): boolean {
  const historicalKeywords = [
    "history",
    "historical",
    "biography",
    "ancient",
    "medieval",
    "renaissance",
    "victorian",
    "civil war",
    "revolution",
    "empire",
    "dynasty",
    "war",
    "battle",
    "era",
    "age",
    "period",
    "chronicle",
    "memoir",
    "autobiography",
  ];

  const titleLower = title.toLowerCase();
  return historicalKeywords.some((keyword) => titleLower.includes(keyword));
}

/**
 * Detect content type from title
 */
function detectContentType(
  title: string
): "article" | "biography" | "timeline" | "document" | "speech" | "historical_fiction" {
  const titleLower = title.toLowerCase();

  if (titleLower.includes("biography") || titleLower.includes("life of")) {
    return "biography";
  }
  if (titleLower.includes("timeline") || titleLower.includes("chronology")) {
    return "timeline";
  }
  if (
    titleLower.includes("speech") ||
    titleLower.includes("address") ||
    titleLower.includes("oration")
  ) {
    return "speech";
  }
  if (
    titleLower.includes("document") ||
    titleLower.includes("letter") ||
    titleLower.includes("manuscript")
  ) {
    return "document";
  }
  if (
    titleLower.includes("fiction") ||
    titleLower.includes("novel") ||
    titleLower.includes("tale")
  ) {
    return "historical_fiction";
  }

  return "article";
}

/**
 * Extract historical period from title
 */
function extractPeriod(title: string): string {
  const periods: Record<string, string> = {
    ancient: "Ancient Times",
    medieval: "Medieval Period",
    renaissance: "Renaissance",
    victorian: "Victorian Era",
    "civil war": "American Civil War Era",
    "world war": "World War Era",
    "industrial": "Industrial Revolution",
    "enlightenment": "Age of Enlightenment",
    "baroque": "Baroque Period",
    "romantic": "Romantic Era",
  };

  const titleLower = title.toLowerCase();
  for (const [key, period] of Object.entries(periods)) {
    if (titleLower.includes(key)) {
      return period;
    }
  }

  return "General History";
}

/**
 * Deduplicate search results by title
 */
function deduplicateResults(
  results: HistoricalSearchResult[]
): HistoricalSearchResult[] {
  const seen = new Set<string>();
  return results.filter((result) => {
    const key = result.title.toLowerCase();
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Get historical content details with enriched metadata
 */
export async function getHistoricalContentDetails(
  contentId: string,
  content: string
): Promise<{
  historicalFigures: string[];
  keyEvents: string[];
  locations: string[];
  period: string;
  timelineEvents: Array<{
    date: string;
    event: string;
    significance: string;
  }>;
}> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a historical analysis AI. Extract key information from historical content.",
        },
        {
          role: "user",
          content: `Analyze this historical content and extract: historical figures mentioned, key events, locations, time period, and create a timeline of major events.\n\nContent:\n${content.substring(0, 2000)}\n\nRespond in JSON format with arrays and objects for each category.`,
        },
      ],
    });

    if (response.choices[0]?.message.content) {
      const content = response.choices[0].message.content;
      try {
        const parsed =
          typeof content === "string" ? JSON.parse(content) : content;
        return parsed;
      } catch {
        return {
          historicalFigures: [],
          keyEvents: [],
          locations: [],
          period: "Unknown",
          timelineEvents: [],
        };
      }
    }

    return {
      historicalFigures: [],
      keyEvents: [],
      locations: [],
      period: "Unknown",
      timelineEvents: [],
    };
  } catch (error) {
    console.error("[Historical Content Details] Error:", error);
    return {
      historicalFigures: [],
      keyEvents: [],
      locations: [],
      period: "Unknown",
      timelineEvents: [],
    };
  }
}
