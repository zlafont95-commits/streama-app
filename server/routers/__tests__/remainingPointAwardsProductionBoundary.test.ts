/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const achievements = source("server/routers/achievements.ts");
const music = source("server/routers/music.ts");
const video = source("server/routers/video.ts");

describe("remaining point award production boundaries", () => {
  it("does not let an account unlock achievements from a browser-selected identifier", () => {
    expect(achievements).toContain("available: false");
    expect(achievements).toContain("verified, idempotent server-side achievement event pipeline");
    expect(achievements).not.toContain("await db.insert(userAchievements).values");
  });

  it("does not award points when a browser reports a song like or listening event", () => {
    expect(music).not.toContain("source: \"like_song\"");
    expect(music).not.toContain("source: \"listen_song\"");
    expect(music).not.toContain("updateUserPoints");
  });

  it("does not award points when a browser submits a video or video-mix record", () => {
    expect(video).not.toContain("source: \"upload_video\"");
    expect(video).not.toContain("source: \"create_video_mix\"");
    expect(video).not.toContain("updateUserPoints");
  });

  it("calculates persisted achievement statistics from aggregate rows instead of result row count", () => {
    expect(achievements).toContain("const total = Number(totalAchievements[0]?.count ?? 0)");
    expect(achievements).toContain("const unlocked = Number(unlockedAchievements[0]?.count ?? 0)");
  });
});
