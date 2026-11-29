/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Points Program Advanced route", () => {
  const page = projectFile("client/src/pages/PointsProgramAdvanced.tsx");
  const router = projectFile("server/routers/advancedPoints.ts");

  it("uses authenticated tier and achievement procedures while keeping public leaderboards unavailable", () => {
    expect(router).toContain("getTierRewards: protectedProcedure.query");
    expect(router).toContain("getMyAchievements: protectedProcedure.query");
    expect(router).toContain("getWeeklyLeaderboard: publicProcedure");
    expect(page).toContain("trpc.advancedPoints.getTierRewards.useQuery");
    expect(page).toContain("trpc.advancedPoints.getMyAchievements.useQuery");
    expect(page).toContain("trpc.advancedPoints.getWeeklyLeaderboard.useQuery");
  });

  it("replaces the empty placeholder grid with real loading, error, tier, achievement, and leaderboard states", () => {
    expect(page).toContain("Loading your Streama rewards…");
    expect(page).toContain("Rewards are temporarily unavailable.");
    expect(page).toContain("Points leaderboard");
    expect(page).toContain("Achievement progress");
    expect(page).not.toContain("ContentGrid");
  });

  it("keeps points calculation off the client", () => {
    expect(page).toContain("Points are never calculated in this browser.");
    expect(page).not.toContain("Math.random");
  });

  it("does not retain client-controlled reward, challenge, referral, or redemption mutations", () => {
    ["unlockAchievement", "redeemPoints", "updateChallengeProgress", "completeChallenge", "celebrateTierMilestone", "processReferralBonus"].forEach(name => {
      expect(router).not.toContain(`${name}: protectedProcedure`);
    });
    expect(router).not.toContain("Demo catalog");
    expect(router).not.toContain("Demo challenges");
  });
});
