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
import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { likedSongs, listeningHistory, userTasks } from "../../drizzle/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { getRewardTasksForUser } from "../services/rewardTasksService";

export const musicRouter = router({
  // ============================================
  // LIKED SONGS
  // ============================================
  
  // Like a song
  likeSong: protectedProcedure
    .input(
      z.object({
        songId: z.string(),
        songTitle: z.string(),
        artist: z.string(),
        album: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(likedSongs).values({
        userId: ctx.user.id,
        songId: input.songId,
        songTitle: input.songTitle,
        artist: input.artist,
        album: input.album,
      });

      return { success: true };
    }),

  // Unlike a song
  unlikeSong: protectedProcedure
    .input(z.object({ songId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .delete(likedSongs)
        .where(and(eq(likedSongs.userId, ctx.user.id), eq(likedSongs.songId, input.songId)));

      return { success: true };
    }),

  // Get liked songs
  getLikedSongs: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    return await db
      .select()
      .from(likedSongs)
      .where(eq(likedSongs.userId, ctx.user.id))
      .orderBy(desc(likedSongs.likedAt));
  }),

  // Check if song is liked
  isLiked: protectedProcedure
    .input(z.object({ songId: z.string() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const result = await db
        .select()
        .from(likedSongs)
        .where(and(eq(likedSongs.userId, ctx.user.id), eq(likedSongs.songId, input.songId)))
        .limit(1);

      return result.length > 0;
    }),

  // ============================================
  // LISTENING HISTORY
  // ============================================

  // Add to listening history
  addToHistory: protectedProcedure.mutation(() => {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Listening history recording is unavailable until playback events can be verified against authorized media delivery.",
    });
  }),

  // Get listening history
  getHistory: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const limit = input.limit || 50;

      return await db
        .select()
        .from(listeningHistory)
        .where(eq(listeningHistory.userId, ctx.user.id))
        .orderBy(desc(listeningHistory.playedAt))
        .limit(limit);
    }),

  // Get listening stats
  getStats: protectedProcedure.query(() => {
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Listening statistics are unavailable until playback events can be verified against authorized media delivery.",
    });
  }),

  // ============================================
  // DAILY TASKS
  // ============================================

  // Get user's daily tasks
  getTasks: protectedProcedure.query(async ({ ctx }) => {
    return getRewardTasksForUser(ctx.user.id);
  }),

  // ============================================
  // SEARCH & RECOMMENDATIONS
  // ============================================

  // Search is unavailable until a licensed catalog or persisted creator catalog is configured.
  search: publicProcedure
    .input(z.object({ query: z.string(), type: z.enum(["all", "songs", "artists", "albums"]).optional() }))
    .query(async ({ input }) => {
      return {
        available: false,
        query: input.query,
        type: input.type ?? "all",
        songs: [],
        artists: [],
        albums: [],
        message: "Music catalog search is unavailable until a licensed or persisted creator catalog is configured.",
      };
    }),

  // Recommendation availability depends on a licensed catalog and verified activity pipeline.
  getRecommendations: publicProcedure.query(async () => ({
    available: false,
    recommendations: [],
    message: "Recommendations are unavailable until a licensed catalog and verified listening-activity pipeline are configured.",
  })),
});
