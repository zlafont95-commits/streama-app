/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const history = readFileSync(resolve(root, "server/routers/history.ts"), "utf8");
const music = readFileSync(resolve(root, "server/routers/music.ts"), "utf8");

describe("listening history write production boundary", () => {
  it("rejects browser-submitted playback metadata until authorized media delivery can verify events", () => {
    [history, music].forEach(source => {
      expect(source).toContain("Listening history recording is unavailable until playback events can be verified against authorized media delivery.");
      expect(source).toContain('code: "PRECONDITION_FAILED"');
      expect(source).not.toContain("db.insert(listeningHistory).values");
    });
  });

  it("does not calculate listening statistics or trends from legacy unverified playback records", () => {
    [history, music].forEach(source => {
      expect(source).toContain("Listening statistics are unavailable until playback events can be verified against authorized media delivery.");
    });
    expect(history).not.toContain("avgCompletion = 100");
    expect(music).not.toContain("totalPlays: 0, uniqueSongs: 0, totalMinutes: 0");
  });
});
