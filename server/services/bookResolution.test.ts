import { describe, expect, it } from "vitest";
import { buildBookInsert, normalizeExternalBookInput } from "./bookResolution";

describe("book resolution payloads", () => {
  it("normalizes supported search results and caps display fields", () => {
    const result = normalizeExternalBookInput({
      source: "gutenberg",
      sourceId: 1342,
      title: "Pride & Prejudice",
      author: "Jane Austen",
      description: "A classic",
      sourceUrl: "https://www.gutenberg.org/ebooks/1342",
    });

    expect(result).toEqual({
      source: "gutenberg",
      sourceId: "1342",
      title: "Pride & Prejudice",
      author: "Jane Austen",
      description: "A classic",
      coverImageUrl: null,
      publicationYear: null,
      sourceUrl: "https://www.gutenberg.org/ebooks/1342",
    });
  });

  it("maps the normalized result into a persistable book with fetched content", () => {
    const input = normalizeExternalBookInput({
      source: "openlibrary",
      sourceId: "/works/OL123W",
      title: "A Story",
      sourceUrl: "https://openlibrary.org/works/OL123W",
    });

    expect(buildBookInsert(input, "full text")).toMatchObject({
      title: "A Story",
      content: "full text",
      source: "openlibrary",
      sourceId: "/works/OL123W",
    });
  });

  it("rejects unsupported sources", () => {
    expect(() => normalizeExternalBookInput({ source: "wikipedia", sourceId: "1", title: "Nope", sourceUrl: "https://example.com" })).toThrow("Unsupported source");
  });
});
