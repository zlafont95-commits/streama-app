/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "client/src/pages/Achievements.tsx"), "utf8");
const router = readFileSync(resolve(process.cwd(), "server/routers/achievements.ts"), "utf8");

describe("achievement progress production boundary", () => {
  it("derives the completion percentage exclusively from authenticated persisted achievement records", () => {
    expect(page).toContain("trpc.achievements.getAll.useQuery");
    expect(page).toContain("achievements.filter(achievement => achievement.unlocked).length");
    expect(page).toContain("const completionPercentage = achievements.length > 0");
    expect(page).toContain("role=\"progressbar\"");
    expect(page).toContain("aria-valuenow={completionPercentage}");
  });

  it("does not introduce generated achievement progress or client-side unlock state", () => {
    expect(page).not.toContain("mockAchievements");
    expect(page).not.toContain("setUnlocked");
    expect(page).not.toContain("Math.random");
  });

  it("keeps achievement unlocking and its dependent realtime delivery unavailable without a verified idempotent server event pipeline", () => {
    expect(router).toContain("available: false");
    expect(router).toContain("verified, idempotent server-side achievement event pipeline");
    expect(router).not.toContain("realtimeManager.sendToUser");
  });
});
