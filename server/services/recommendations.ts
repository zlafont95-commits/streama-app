import { invokeLLM } from "../_core/llm";

export interface UserPreferences {
  userId: number;
  favoriteGenres: string[];
  favoriteAuthors: string[];
  readingHistory: Array<{
    bookId: number;
    title: string;
    genre: string;
    author: string;
    rating?: number;
  }>;
  creationHistory: Array<{
    emotionalTone: string;
    visualStyle: string;
  }>;
}

export interface BookRecommendation {
  bookId: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  coverImageUrl?: string;
  matchScore: number; // 0-100
  recommendationReason: string;
  similarTo?: string[]; // Similar books user has read
}

/**
 * Analyze user preferences from reading and creation history
 */
export async function analyzeUserPreferences(
  preferences: UserPreferences
): Promise<{
  primaryGenres: string[];
  preferredEmotions: string[];
  preferredVisualStyles: string[];
  readingLevel: "beginner" | "intermediate" | "advanced";
  creativePreferences: string;
} | null> {
  try {
    const readingHistorySummary = preferences.readingHistory
      .slice(-10)
      .map((b) => `${b.title} by ${b.author} (${b.genre})`)
      .join(", ");

    const creationSummary = preferences.creationHistory
      .slice(-10)
      .map((c) => `${c.emotionalTone} + ${c.visualStyle}`)
      .join(", ");

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a literary analyst. Analyze user preferences based on their reading and creation history.

Return a JSON object with:
- primaryGenres: string[] (top 3 genres)
- preferredEmotions: string[] (emotional tones they gravitate toward)
- preferredVisualStyles: string[] (visual styles they prefer)
- readingLevel: "beginner" | "intermediate" | "advanced"
- creativePreferences: string (summary of creative preferences)`,
        },
        {
          role: "user",
          content: `Analyze this user's preferences:

Reading History: ${readingHistorySummary}
Favorite Genres: ${preferences.favoriteGenres.join(", ")}
Favorite Authors: ${preferences.favoriteAuthors.join(", ")}

Creation History: ${creationSummary}

Provide analysis as JSON.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "user_preferences",
          strict: true,
          schema: {
            type: "object",
            properties: {
              primaryGenres: {
                type: "array",
                items: { type: "string" },
              },
              preferredEmotions: {
                type: "array",
                items: { type: "string" },
              },
              preferredVisualStyles: {
                type: "array",
                items: { type: "string" },
              },
              readingLevel: {
                type: "string",
                enum: ["beginner", "intermediate", "advanced"],
              },
              creativePreferences: { type: "string" },
            },
            required: [
              "primaryGenres",
              "preferredEmotions",
              "preferredVisualStyles",
              "readingLevel",
              "creativePreferences",
            ],
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return JSON.parse(content);
    }

    return null;
  } catch (error) {
    console.error("[Preference Analysis] Error:", error);
    return null;
  }
}

/**
 * Generate personalized book recommendations
 */
export async function generateRecommendations(
  preferences: UserPreferences,
  limit: number = 10
): Promise<BookRecommendation[] | null> {
  try {
    const readingHistorySummary = preferences.readingHistory
      .slice(-5)
      .map((b) => b.title)
      .join(", ");

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a book recommendation expert. Based on user preferences, recommend books they would love.

For each recommendation, return:
- title: string (book title)
- author: string (author name)
- genre: string (primary genre)
- description: string (brief description)
- matchScore: number (0-100, how well it matches preferences)
- recommendationReason: string (why we recommend this book)
- similarTo: string[] (books they've read that are similar)

Return a JSON array of ${limit} recommendations.`,
        },
        {
          role: "user",
          content: `Recommend books for this user:

Favorite Genres: ${preferences.favoriteGenres.join(", ")}
Favorite Authors: ${preferences.favoriteAuthors.join(", ")}
Recently Read: ${readingHistorySummary}

Provide ${limit} personalized recommendations as JSON array.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "book_recommendations",
          strict: true,
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                author: { type: "string" },
                genre: { type: "string" },
                description: { type: "string" },
                matchScore: { type: "number" },
                recommendationReason: { type: "string" },
                similarTo: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: [
                "title",
                "author",
                "genre",
                "description",
                "matchScore",
                "recommendationReason",
                "similarTo",
              ],
            },
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return parsed.map((rec: any, idx: number) => ({
        bookId: idx + 1, // Mock ID
        title: rec.title,
        author: rec.author,
        genre: rec.genre,
        description: rec.description,
        matchScore: rec.matchScore,
        recommendationReason: rec.recommendationReason,
        similarTo: rec.similarTo,
      }));
    }

    return null;
  } catch (error) {
    console.error("[Recommendations] Error:", error);
    return null;
  }
}

/**
 * Calculate similarity score between two books
 */
export function calculateSimilarityScore(
  book1: { genre: string; author: string },
  book2: { genre: string; author: string }
): number {
  let score = 0;

  if (book1.genre === book2.genre) score += 50;
  if (book1.author === book2.author) score += 50;

  return score;
}

/**
 * Find similar books based on user's reading history
 */
export async function findSimilarBooks(
  bookTitle: string,
  bookGenre: string,
  bookAuthor: string,
  limit: number = 5
): Promise<BookRecommendation[] | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a book recommendation expert. Find books similar to the given book.

Return a JSON array with:
- title: string
- author: string
- genre: string
- description: string
- matchScore: number (0-100)
- recommendationReason: string
- similarTo: string[] (what makes it similar)`,
        },
        {
          role: "user",
          content: `Find ${limit} books similar to:
Title: ${bookTitle}
Author: ${bookAuthor}
Genre: ${bookGenre}

Return as JSON array.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "similar_books",
          strict: true,
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                author: { type: "string" },
                genre: { type: "string" },
                description: { type: "string" },
                matchScore: { type: "number" },
                recommendationReason: { type: "string" },
                similarTo: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: [
                "title",
                "author",
                "genre",
                "description",
                "matchScore",
                "recommendationReason",
                "similarTo",
              ],
            },
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return parsed.map((book: any, idx: number) => ({
        bookId: idx + 1,
        title: book.title,
        author: book.author,
        genre: book.genre,
        description: book.description,
        matchScore: book.matchScore,
        recommendationReason: book.recommendationReason,
        similarTo: book.similarTo,
      }));
    }

    return null;
  } catch (error) {
    console.error("[Similar Books] Error:", error);
    return null;
  }
}
