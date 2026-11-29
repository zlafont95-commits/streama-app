/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("search bar production boundary", () => {
  const layout = readFileSync(resolve(process.cwd(), "client/src/components/YouTubeLayout.tsx"), "utf8");
  const realtimeSearch = readFileSync(resolve(process.cwd(), "client/src/components/RealtimeSearchBar.tsx"), "utf8");

  it("does not retain an unused placeholder search component", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/components/SearchBar.tsx"))).toBe(false);
  });

  it("hands submitted top-navigation queries to the authenticated realtime search surface", () => {
    expect(layout).toContain("new CustomEvent(OPEN_STREAMA_SEARCH_EVENT, { detail: { query } })");
    expect(layout).toContain("setSearchQuery('')");
    expect(layout).not.toContain("console.log('Search:'");
    expect(realtimeSearch).toContain("type OpenSearchEventDetail = { query?: string }");
    expect(realtimeSearch).toContain("detail?.query");
    expect(realtimeSearch).toContain("if (typeof query === 'string') setQuery(query)");
  });
});
