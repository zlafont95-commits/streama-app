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
const advancedPoints = source("server/routers/advancedPoints.ts");
const engagement = source("server/routers/engagementFeatures.ts");

describe("points and rewards production boundaries", () => {
  it("does not expose client-controlled points earning, transfers, or redemptions", () => {
    expect(engagement).not.toContain("earnPoints: protectedProcedure");
    expect(engagement).not.toContain("redeemPoints: protectedProcedure");
    expect(engagement).not.toContain("giftPoints: protectedProcedure");
    expect(engagement).not.toContain("redeem-${Date.now()}");
    expect(engagement).not.toContain("gift-${Date.now()}");
  });

  it("bounds all read-only points history and leaderboard requests", () => expect(engagement.match(/\.int\(\)\.min\(1\)\.max\(100\)/g)).toHaveLength(3));

  it("returns a privacy-safe unavailable leaderboard rather than exposing accounts", () => {
    expect(advancedPoints).toContain("const unavailableLeaderboard");
    expect(advancedPoints).toContain("consented visibility");
    expect(engagement).toContain("available: false");
  });

  it("does not retain fabricated tier benefits, redemption catalog, or challenge records", () => {
    expect(advancedPoints).not.toContain("Bronze Badge");
    expect(advancedPoints).not.toContain("Custom Theme");
    expect(advancedPoints).not.toContain("7-Day Streak");
  });

  it("keeps account achievement and redemption history reads scoped to the caller", () => {
    expect(advancedPoints).toContain("eq(userAchievements.userId, ctx.user.id)");
    expect(advancedPoints).toContain("eq(pointsRedemptions.userId, ctx.user.id)");
  });
});
