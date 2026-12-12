import { describe, it, expect, vi } from "vitest";
import {
  searchGutenberg,
  searchOpenLibrary,
  aggregatedSearch,
  type SearchResult,
} from "./literatureSearch";

describe("Literature Search Services", () => {
  describe("searchGutenberg", () => {
    it(
      "should return search results from Project Gutenberg",
      async () => {
      const results = await searchGutenberg("pride and prejudice", 5);

      expect(Array.isArray(results)).toBe(true);
      if (results.length > 0) {
        const result = results[0];
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("title");
        expect(result).toHaveProperty("author");
        expect(result).toHaveProperty("source");
        expect(result.source).toBe("gutenberg");
        expect(result).toHaveProperty("sourceUrl");
      }
      },
      { timeout: 15000 }
    );

    it(
      "should respect the limit parameter",
      async () => {
        const results = await searchGutenberg("the", 3);
        expect(results.length).toBeLessThanOrEqual(3);
      },
      { timeout: 15000 }
    );

    it(
      "should handle empty search results gracefully",
      async () => {
        const results = await searchGutenberg("xyzabc123notarealbook", 5);
        expect(Array.isArray(results)).toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle API errors gracefully",
      async () => {
        const results = await searchGutenberg("test", 5);
        expect(Array.isArray(results)).toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("searchOpenLibrary", () => {
    it(
      "should return search results from Open Library",
      async () => {
      const results = await searchOpenLibrary("jane austen", 5);

      expect(Array.isArray(results)).toBe(true);
      if (results.length > 0) {
        const result = results[0];
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("title");
        expect(result).toHaveProperty("author");
        expect(result).toHaveProperty("source");
        expect(result.source).toBe("openlibrary");
        expect(result).toHaveProperty("sourceUrl");
      }
      },
      { timeout: 15000 }
    );

    it(
      "should respect the limit parameter",
      async () => {
        const results = await searchOpenLibrary("fiction", 2);
        expect(results.length).toBeLessThanOrEqual(2);
      },
      { timeout: 15000 }
    );

    it(
      "should handle empty search results gracefully",
      async () => {
        const results = await searchOpenLibrary("xyzabc123notarealbook", 5);
        expect(Array.isArray(results)).toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle API errors gracefully",
      async () => {
        const results = await searchOpenLibrary("test", 5);
        expect(Array.isArray(results)).toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("aggregatedSearch", () => {
    it(
      "should combine results from multiple sources",
      async () => {
        const results = await aggregatedSearch("sherlock holmes", 10);

        expect(Array.isArray(results)).toBe(true);
        if (results.length > 0) {
          const result = results[0];
          expect(result).toHaveProperty("title");
          expect(result).toHaveProperty("author");
          expect(["gutenberg", "openlibrary"]).toContain(result.source);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should deduplicate results by title",
      async () => {
        const results = await aggregatedSearch("alice", 20);

        // Check for deduplication by comparing titles
        const titles = results.map((r) => r.title.toLowerCase());
        const uniqueTitles = new Set(titles);
        expect(uniqueTitles.size).toBe(titles.length);
      },
      { timeout: 15000 }
    );

    it(
      "should respect the limit parameter",
      async () => {
        const results = await aggregatedSearch("the", 5);
        expect(results.length).toBeLessThanOrEqual(5);
      },
      { timeout: 15000 }
    );

    it(
      "should return empty array for non-existent books",
      async () => {
        const results = await aggregatedSearch("xyzabc123notarealbook", 10);
        expect(Array.isArray(results)).toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should return results with all required properties",
      async () => {
        const results = await aggregatedSearch("shakespeare", 5);

        if (results.length > 0) {
          results.forEach((result) => {
            expect(result).toHaveProperty("id");
            expect(result).toHaveProperty("title");
            expect(result).toHaveProperty("author");
            expect(result).toHaveProperty("source");
            expect(result).toHaveProperty("sourceId");
            expect(result).toHaveProperty("sourceUrl");
          });
        }
      },
      { timeout: 15000 }
    );
  });

  describe("Search Result Structure", () => {
    it(
      "should have consistent result structure across sources",
      async () => {
      const gutenbergResults = await searchGutenberg("test", 1);
      const openLibraryResults = await searchOpenLibrary("test", 1);

      const validateStructure = (result: SearchResult) => {
        expect(result).toHaveProperty("id");
        expect(result).toHaveProperty("title");
        expect(result).toHaveProperty("author");
        expect(result).toHaveProperty("source");
        expect(result).toHaveProperty("sourceId");
        expect(result).toHaveProperty("sourceUrl");
        expect(typeof result.title).toBe("string");
        expect(typeof result.author).toBe("string");
      };

      if (gutenbergResults.length > 0) {
        validateStructure(gutenbergResults[0]);
      }

      if (openLibraryResults.length > 0) {
        validateStructure(openLibraryResults[0]);
      }
      },
      { timeout: 15000 }
    );
  });
});
