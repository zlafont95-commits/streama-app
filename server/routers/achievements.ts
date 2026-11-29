/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { achievements, userAchievements } from "../../drizzle/schema";
import { eq, and, desc, count } from "drizzle-orm";

/**
 * Achievements Router
 * Manages achievement definitions and user progress
 * Schema: achievements table has id, name, description, icon, category, requirement, requirementType, rewardPoints
 * Schema: userAchievements table has id, userId, achievementId, unlockedAt (no progress or unlocked fields)
 */
export const achievementsRouter = router({
  /**
   * Get all available achievements with user's unlock status
   */
  getAll: protectedProcedure
    .input(z.object({
      category: z.enum(["listening", "social", "points", "engagement", "all"]).optional().default("all"),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      let allAchievements = await db.select().from(achievements);

      if (input.category !== "all") {
        allAchievements = allAchievements.filter(a => a.category === input.category);
      }

      // Get user's unlocked achievements
      const userUnlocked = await db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, ctx.user.id));

      const unlockedMap = new Map(
        userUnlocked.map(u => [u.achievementId, u])
      );

      const achievementsWithStatus = allAchievements.map(achievement => ({
        ...achievement,
        isUnlocked: unlockedMap.has(achievement.id),
        unlockedAt: unlockedMap.get(achievement.id)?.unlockedAt || null,
      }));

      return { achievements: achievementsWithStatus };
    }),

  /**
   * Get user's unlocked achievements
   */
  getUnlocked: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const unlocked = await db
        .select({
          achievement: achievements,
          unlockedAt: userAchievements.unlockedAt,
        })
        .from(userAchievements)
        .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(eq(userAchievements.userId, ctx.user.id))
        .orderBy(desc(userAchievements.unlockedAt));

      return { achievements: unlocked };
    }),

  /**
   * Check if achievement is unlocked
   */
  isUnlocked: protectedProcedure
    .input(z.object({
      achievementId: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(userAchievements)
        .where(
          and(
            eq(userAchievements.userId, ctx.user.id),
            eq(userAchievements.achievementId, input.achievementId)
          )
        )
        .limit(1);

      return {
        unlocked: result.length > 0,
        unlockedAt: result[0]?.unlockedAt || null,
      };
    }),

  /**
   * Unlock an achievement
   */
  unlock: protectedProcedure
    .input(z.object({
      achievementId: z.number(),
    }))
    .mutation(async () => {
      return {
        available: false,
        message: "Achievement unlocking is unavailable until Streama has a verified, idempotent server-side achievement event pipeline.",
      };
    }),

  /**
   * Get achievement statistics
   */
  getStats: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const totalAchievements = await db.select({ count: count() }).from(achievements);
      
      const unlockedAchievements = await db
        .select({ count: count() })
        .from(userAchievements)
        .where(eq(userAchievements.userId, ctx.user.id));

      const total = Number(totalAchievements[0]?.count ?? 0);
      const unlocked = Number(unlockedAchievements[0]?.count ?? 0);
      const locked = total - unlocked;
      const completionPercentage = total > 0 ? Math.round((unlocked / total) * 100) : 0;

      return {
        total,
        unlocked,
        locked,
        completionPercentage,
      };
    }),

  /**
   * Get recently unlocked achievements
   */
  getRecent: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(20).optional().default(5),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const recent = await db
        .select({
          achievement: achievements,
          unlockedAt: userAchievements.unlockedAt,
        })
        .from(userAchievements)
        .innerJoin(achievements, eq(userAchievements.achievementId, achievements.id))
        .where(eq(userAchievements.userId, ctx.user.id))
        .orderBy(desc(userAchievements.unlockedAt))
        .limit(input.limit);

      return { achievements: recent };
    }),

  /**
   * Get achievements by category
   */
  getByCategory: protectedProcedure
    .input(z.object({
      category: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const categoryAchievements = await db
        .select()
        .from(achievements)
        .where(eq(achievements.category, input.category));

      // Get user's unlocked achievements
      const userUnlocked = await db
        .select()
        .from(userAchievements)
        .where(eq(userAchievements.userId, ctx.user.id));

      const unlockedMap = new Map(
        userUnlocked.map(u => [u.achievementId, u])
      );

      const achievementsWithStatus = categoryAchievements.map(achievement => ({
        ...achievement,
        isUnlocked: unlockedMap.has(achievement.id),
        unlockedAt: unlockedMap.get(achievement.id)?.unlockedAt || null,
      }));

      return { achievements: achievementsWithStatus };
    }),
});

export type AchievementsRouter = typeof achievementsRouter;
