import type { InsertBook } from "../../drizzle/schema";

export type ExternalBookInput = {
  source: "gutenberg" | "openlibrary";
  sourceId: string;
  title: string;
  author: string | null;
  description: string | null;
  coverImageUrl: string | null;
  publicationYear: number | null;
  sourceUrl: string;
};

export function normalizeExternalBookInput(value: unknown): ExternalBookInput {
  if (typeof value !== "object" || value === null) throw new Error("Invalid input");
  const input = value as Record<string, unknown>;
  const source = String(input.source);
  if (source !== "gutenberg" && source !== "openlibrary") throw new Error("Unsupported source");
  return {
    source,
    sourceId: String(input.sourceId),
    title: String(input.title).slice(0, 500),
    author: input.author ? String(input.author).slice(0, 255) : null,
    description: input.description ? String(input.description) : null,
    coverImageUrl: input.coverImageUrl ? String(input.coverImageUrl).slice(0, 500) : null,
    publicationYear: input.publicationYear ? Number(input.publicationYear) : null,
    sourceUrl: String(input.sourceUrl),
  };
}

export function buildBookInsert(input: ExternalBookInput, content: string | null): InsertBook {
  return {
    title: input.title,
    author: input.author,
    description: input.description,
    content,
    source: input.source,
    sourceId: input.sourceId,
    sourceUrl: input.sourceUrl,
    coverImageUrl: input.coverImageUrl,
    publicationYear: input.publicationYear,
  };
}
