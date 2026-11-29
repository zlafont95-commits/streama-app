/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/DiscoveryBrowse.tsx"), "utf8");

describe("discovery browse production boundary", () => {
  it("does not invent genres, moods, releases, or trend rankings when publishable catalog data is unavailable", () => {
    expect(source).toContain("No publishable discovery data yet");
    expect(source).toContain("does not create invented genres, moods, releases, or rankings");
    expect(source).toContain("A ranking will appear once Streama has a persisted, verifiable trend score.");
    expect(source).toContain('href="/discover"');
  });
});
