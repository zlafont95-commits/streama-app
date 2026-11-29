/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(import.meta.dirname, "../../pages/Achievements.tsx"), "utf8");
const router = readFileSync(resolve(import.meta.dirname, "../../../../server/routers/achievements.ts"), "utf8");

describe("achievement category presentation", () => {
  it("derives category controls from persisted achievement records", () => {
    expect(page).toContain("achievement.category");
    expect(page).toContain("new Set(achievements.map");
    expect(page).toContain("visibleAchievements");
    expect(page).toContain("No persisted achievements are available in this category.");
  });

  it("does not expose a fabricated progress field or client unlock transition", () => {
    expect(router).toContain("userAchievements table has id, userId, achievementId, unlockedAt (no progress or unlocked fields)");
    expect(router).toContain("Achievement unlocking is unavailable until Streama has a verified");
    expect(page).not.toContain("achievement.progress");
  });
});
