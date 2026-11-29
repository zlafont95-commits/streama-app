/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is prohibited
 * without explicit written permission from Zachary Lafontaine.
 */

import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { achievements, pointsRedemptions, userAchievements, userPointsBalance } from "../../drizzle/schema";
import { desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

type TierReward = { id: string; name: string; type: string };
const unavailableTierRewards: TierReward[] = [];

const unavailableLeaderboard = () => ({
  available: false,
  entries: [],
  message: "Points leaderboards are unavailable until Streama implements consented visibility and safe public profile projections.",
});

/**
 * Advanced points data is read-only. Points can only be awarded or redeemed from verified
 * server-side event and fulfillment paths; this public router never trusts a client reward,
 * balance change, achievement claim, referral, challenge completion, or redemption price.
 */
export const advancedPointsRouter = router({
  getTierRewards: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Points tier information is unavailable" });

    const balance = await db.select().from(userPointsBalance).where(eq(userPointsBalance.userId, ctx.user.id)).limit(1);
    return {
      available: false,
      currentTier: balance[0]?.currentTier ?? null,
      rewards: unavailableTierRewards,
      message: "Tier benefits are unavailable until Streama has verified, server-enforced fulfillment for each benefit.",
    };
  }),

  getWeeklyLeaderboard: publicProcedure.input(z.object({ limit: z.number().int().min(1).max(100).default(10) })).query(async () => unavailableLeaderboard()),
  getMonthlyLeaderboard: publicProcedure.input(z.object({ limit: z.number().int().min(1).max(100).default(10) })).query(async () => unavailableLeaderboard()),
  getAllTimeLeaderboard: publicProcedure.input(z.object({ limit: z.number().int().min(1).max(100).default(10) })).query(async () => unavailableLeaderboard()),

  getAllAchievements: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Achievement catalog is unavailable" });
    return db.select().from(achievements).orderBy(achievements.category, achievements.requirement);
  }),

  getMyAchievements: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Achievement progress is unavailable" });

    const allAchievements = await db.select().from(achievements);
    const unlocked = await db
      .select({ achievement: achievements, unlockedAt: userAchievements.unlockedAt })
      .from(userAchievements)
      .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
      .where(eq(userAchievements.userId, ctx.user.id));
    const unlockedIds = new Set(unlocked.map(entry => entry.achievement.id));
    const locked = allAchievements.filter(achievement => !unlockedIds.has(achievement.id));

    return {
      unlocked,
      locked,
      totalUnlocked: unlocked.length,
      totalAchievements: allAchievements.length,
      completionPercentage: allAchievements.length ? (unlocked.length / allAchievements.length) * 100 : 0,
    };
  }),

  getRedemptionCatalog: publicProcedure.query(async () => ({
    available: false,
    catalog: [],
    message: "Points redemptions are unavailable until Streama has verified, server-enforced fulfillment for each reward.",
  })),

  getMyRedemptions: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Redemption history is unavailable" });
    return db.select().from(pointsRedemptions).where(eq(pointsRedemptions.userId, ctx.user.id)).orderBy(desc(pointsRedemptions.createdAt));
  }),

  getActiveChallenges: publicProcedure.query(async () => ({
    available: false,
    challenges: [],
    message: "Challenges are unavailable until Streama has a persisted challenge definition and verified event-progress pipeline.",
  })),

  checkPointsExpiration: protectedProcedure.query(async () => ({
    available: false,
    expiringPoints: null,
    expirationDate: null,
    message: "Points expiration is unavailable until Streama has an approved and enforced expiration policy.",
  })),
});
