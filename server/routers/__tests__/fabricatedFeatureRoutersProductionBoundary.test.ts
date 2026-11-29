/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("fabricated feature routers production boundary", () => {
  it("does not generate discovery catalog, recommendation, trend, or release rows", () => {
    const source = read("server/routers/searchDiscoveryFeatures.ts");
    expect(source).toContain("available: false");
    expect(source).not.toContain("Array.from");
    expect(source).not.toContain("api.example.com");
    expect(source).not.toContain("Math.random");
  });

  it("does not issue unpersisted legacy message, group, reaction, or read states", () => {
    const source = read("server/routers/socialMessagingFeatures.ts");
    expect(source).toContain("available: false");
    expect(source).not.toContain("Date.now");
    expect(source).not.toContain("Array.from");
    expect(source).not.toContain("messageId");
  });

  it("does not accept client-supplied catalog identity or playback claims in legacy streaming operations", () => {
    const source = read("server/routers/musicStreamingFeatures.ts");
    expect(source).toContain("available: false");
    expect(source).not.toContain("addLikedSongDb");
    expect(source).not.toContain("addToListeningHistoryDb");
    expect(source).not.toContain("incrementVideoViewsDb");
  });
});
