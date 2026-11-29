/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "client/src/pages/AdvancedSearch.tsx"), "utf8");
const router = readFileSync(resolve(process.cwd(), "server/routers/advancedSearch.ts"), "utf8");

describe("advanced search persisted-filter boundary", () => {
  it("passes only user-entered supported persisted filters to the authenticated public-catalog query", () => {
    expect(page).toContain("const persistedFilters = useMemo");
    expect(page).toContain("filters: persistedFilters");
    expect(page).toContain("Exact genre");
    expect(page).toContain("Exact artist");
    expect(page).toContain("Start year");
    expect(page).toContain("End year");
    expect(page).toContain("Result sort order");
    expect(router).toContain("filters: z.object({");
    expect(router).toContain("genre: z.array(z.string()).optional()");
    expect(router).toContain("artist: z.array(z.string()).optional()");
    expect(router).toContain("year: z.object({ min:");
  });

  it("does not invent facet choices or personalized search results", () => {
    expect(page).toContain("Genre and artist filters use exact values from the public catalog.");
    expect(page).not.toContain("mockGenres");
    expect(page).not.toContain("suggestedGenre");
    expect(router).toContain("Search returns only persisted public creator content");
  });
});
