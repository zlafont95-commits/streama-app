/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const routerSource = readFileSync(resolve(root, "server/routers/achievements.ts"), "utf8");
const pageSource = readFileSync(resolve(root, "client/src/pages/Achievements.tsx"), "utf8");

describe("achievement production boundary", () => {
  it("derives each visible unlock state from the authenticated account’s persisted achievement rows", () => {
    expect(routerSource).toContain("eq(userAchievements.userId, ctx.user.id)");
    expect(routerSource).toContain("const unlockedMap = new Map");
    expect(routerSource).toContain("isUnlocked: unlockedMap.has(achievement.id)");
    expect(routerSource).toContain("unlockedAt: unlockedMap.get(achievement.id)?.unlockedAt || null");
  });

  it("does not permit client-triggered achievement unlocking until a verified idempotent event pipeline exists", () => {
    expect(routerSource).toContain("available: false");
    expect(routerSource).toContain("verified, idempotent server-side achievement event pipeline");
    expect(routerSource).not.toContain("db.insert(userAchievements)");
  });

  it("renders account-derived counts and points from the live achievement query without seeded cards or client rewards", () => {
    expect(pageSource).toContain("trpc.achievements.getAll.useQuery");
    expect(pageSource).toContain("achievements.filter(achievement => achievement.unlocked)");
    expect(pageSource).toContain("reduce((sum, achievement) => sum + achievement.points, 0)");
    expect(pageSource).not.toContain("const achievements = [");
    expect(pageSource).not.toContain("unlock.mutate");
  });
});
