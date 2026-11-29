/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/advancedSearch.ts"), "utf8");

describe("advanced search production boundary", () => {
  it("searches only persisted public creator content", () => {
    expect(source).toContain("from(playlists)");
    expect(source).toContain("from(videos)");
    expect(source).toContain("from(podcasts)");
    expect(source).toContain("eq(playlists.isPublic, true)");
  });

  it("does not retain fabricated semantic, recommendation, trend, history, or analytics records", () => {
    ["demoTracks", "semanticSearch:", "fullTextSearch:", "facetedSearch:", "fuzzySearch:", "collaborativeSearch:", "trendingSearch:", "getSearchSuggestions:", "recordSearchAnalytics:", "getSearchHistory:", "getSearchAnalytics:"].forEach(marker => expect(source).not.toContain(marker));
  });

  it("states the unavailable licensed and personalized search boundaries", () => {
    expect(source).toContain("Licensed music discovery and personalized search are unavailable");
    expect(source).toContain("searchableTypes");
  });
});
