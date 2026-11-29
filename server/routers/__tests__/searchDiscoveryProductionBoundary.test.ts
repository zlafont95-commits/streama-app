/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/searchDiscovery.ts"), "utf8");

describe("search discovery production boundary", () => {
  it("does not retain fabricated search, recommendation, chart, browse, or home-feed records", () => {
    expect(source).toContain("available: false");
    ["demoSearchResults", "demoRecommendations", "demoTrending", "demoGenres", "demoMoods", "getRecommendations:", "getTrending:", "getHomeFeed:"].forEach(marker => expect(source).not.toContain(marker));
  });

  it("states catalog rights, privacy, and ranking prerequisites", () => {
    expect(source).toContain("authoritative source records");
    expect(source).toContain("content rights");
    expect(source).toContain("privacy-reviewed personalization");
    expect(source).toContain("durable ranking infrastructure");
  });
});
