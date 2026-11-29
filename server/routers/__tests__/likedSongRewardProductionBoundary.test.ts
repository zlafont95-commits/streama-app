/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/likedSongs.ts"), "utf8");
const rewardTaskService = readFileSync(resolve(process.cwd(), "server/services/rewardTasksService.ts"), "utf8");

describe("liked-song reward production boundary", () => {
  it("does not award task progress from client-supplied song identity", () => {
    expect(source).not.toContain("recordRewardTaskActivity");
    expect(source).toContain("recordCompanionInteraction");
  });

  it("does not retain an unconnected task-completion points writer", () => {
    expect(rewardTaskService).not.toContain("recordRewardTaskActivity");
    expect(rewardTaskService).not.toContain("updateUserPoints");
    expect(rewardTaskService).not.toContain("createPointsTransaction");
  });
});
