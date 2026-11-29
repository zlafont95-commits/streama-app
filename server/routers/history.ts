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
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { listeningHistory } from "../../drizzle/schema";
import { eq, and, desc, gte, lte, sql } from "drizzle-orm";

/**
 * Listening History Router
 * Tracks and manages user's playback history with analytics
 */
export const historyRouter = router({
  /**
   * Get listening history with pagination
   */
  getAll: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).optional().default(50),
      offset: z.number().min(0).optional().default(0),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Build where conditions
      const conditions = [eq(listeningHistory.userId, ctx.user.id)];
      if (input.startDate) {
        conditions.push(gte(listeningHistory.playedAt, input.startDate));
      }
      if (input.endDate) {
        conditions.push(lte(listeningHistory.playedAt, input.endDate));
      }

      const history = await db
        .select()
        .from(listeningHistory)
        .where(and(...conditions))
        .orderBy(desc(listeningHistory.playedAt))
        .limit(input.limit)
        .offset(input.offset);

      const total = await db
        .select({ count: listeningHistory.id })
        .from(listeningHistory)
        .where(eq(listeningHistory.userId, ctx.user.id));

      return {
        history,
        total: total.length,
        hasMore: input.offset + history.length < total.length,
      };
    }),

  /**
   * Add a song to listening history
   */
  addEntry: protectedProcedure.mutation(() => {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Listening history recording is unavailable until playback events can be verified against authorized media delivery.",
    });
  }),

  /**
   * Get listening statistics
   */
  getStats: protectedProcedure
    .input(z.object({
      period: z.enum(["today", "week", "month", "year", "all"]).optional().default("all"),
    }))
    .query(() => {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Listening statistics are unavailable until playback events can be verified against authorized media delivery.",
      });
    }),

  /**
   * Get recently played songs
   */
  getRecent: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(50).optional().default(20),
      unique: z.boolean().optional().default(false),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const history = await db
        .select()
        .from(listeningHistory)
        .where(eq(listeningHistory.userId, ctx.user.id))
        .orderBy(desc(listeningHistory.playedAt))
        .limit(input.unique ? input.limit * 3 : input.limit);

      if (input.unique) {
        // Remove duplicates by songId
        const seen = new Set<string>();
        const unique = history.filter(entry => {
          if (seen.has(entry.songId)) return false;
          seen.add(entry.songId);
          return true;
        });
        return { history: unique.slice(0, input.limit) };
      }

      return { history };
    }),

  /**
   * Clear listening history
   */
  clear: protectedProcedure
    .input(z.object({
      before: z.date().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      if (input.before) {
        await db
          .delete(listeningHistory)
          .where(
            and(
              eq(listeningHistory.userId, ctx.user.id),
              lte(listeningHistory.playedAt, input.before)
            )
          );
      } else {
        await db
          .delete(listeningHistory)
          .where(eq(listeningHistory.userId, ctx.user.id));
      }

      return { success: true, message: "Listening history cleared" };
    }),

  /**
   * Get listening trends (daily breakdown)
   */
  getTrends: protectedProcedure
    .input(z.object({
      days: z.number().min(1).max(90).optional().default(30),
    }))
    .query(() => {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "Listening statistics are unavailable until playback events can be verified against authorized media delivery.",
      });
    }),
});

export type HistoryRouter = typeof historyRouter;
