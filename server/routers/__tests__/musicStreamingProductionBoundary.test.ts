/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/musicStreaming.ts"), "utf8");

describe("music streaming production boundary", () => {
  it("returns an explicit licensed-catalog unavailable state instead of fabricated media or playback", () => {
    expect(source).toContain("available: false");
    expect(source).toContain("licensed catalog provider");
    expect(source).not.toContain("demoTracks");
    expect(source).not.toContain("demoAlbums");
    expect(source).not.toContain("demoArtists");
    expect(source).not.toContain("getPlaybackState");
  });
});
