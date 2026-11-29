/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Achievements.tsx"), "utf8");

describe("achievements production boundary", () => {
  it("keeps the page type checked and shows earned points from unlocked persisted records only", () => {
    expect(source).not.toContain("@ts-nocheck");
    expect(source).toContain("achievements.filter(achievement => achievement.unlocked).reduce");
    expect(source).toContain("Total Points Earned");
  });

  it("does not invent progress that is absent from the persisted achievement contract", () => {
    expect(source).toContain("data?.achievements");
    expect(source).not.toContain("Progress</span>");
    expect(source).not.toContain("achievement.progress");
  });
});
