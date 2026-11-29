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
import { likedSongs } from "../../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { recordCompanionInteraction } from "../services/companionService";

/**
 * Liked Songs Router
 * Manages user's favorite tracks with full CRUD operations
 */
export const likedSongsRouter = router({
  /**
   * Get all liked songs for the current user
   */
  getAll: protectedProcedure
    .input(z.object({
      sortBy: z.enum(["addedAt", "title", "artist"]).optional().default("addedAt"),
      order: z.enum(["asc", "desc"]).optional().default("desc"),
      limit: z.number().min(1).max(100).optional().default(50),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const songs = await db
        .select()
        .from(likedSongs)
        .where(eq(likedSongs.userId, ctx.user.id))
        .orderBy(input.order === "desc" ? desc(likedSongs.likedAt) : likedSongs.likedAt)
        .limit(input.limit)
        .offset(input.offset);

      const total = await db
        .select({ count: likedSongs.id })
        .from(likedSongs)
        .where(eq(likedSongs.userId, ctx.user.id));

      return {
        songs,
        total: total.length,
        hasMore: input.offset + songs.length < total.length,
      };
    }),

  /**
   * Check if a song is liked
   */
  isLiked: protectedProcedure
    .input(z.object({
      songId: z.string(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(likedSongs)
        .where(
          and(
            eq(likedSongs.userId, ctx.user.id),
            eq(likedSongs.songId, input.songId)
          )
        )
        .limit(1);

      return { isLiked: result.length > 0 };
    }),

  /**
   * Like a song
   */
  like: protectedProcedure
    .input(z.object({
      songId: z.string(),
      title: z.string(),
      artist: z.string(),
      album: z.string().optional(),
      duration: z.number().optional(),
      coverUrl: z.string().optional(),
      audioUrl: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if already liked
      const existing = await db
        .select()
        .from(likedSongs)
        .where(
          and(
            eq(likedSongs.userId, ctx.user.id),
            eq(likedSongs.songId, input.songId)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        return { success: true, message: "Song already liked", alreadyLiked: true };
      }

      // Add to liked songs
      await db.insert(likedSongs).values({
        userId: ctx.user.id,
      songId: input.songId,
      songTitle: input.title,
      artist: input.artist,
      album: input.album,
      likedAt: new Date(),
      });

      await recordCompanionInteraction(ctx.user.id, "liked_song", { source: "liked_songs" }).catch(error => {
        console.warn("[Companion] Could not record liked-song progression:", error);
      });

      return { success: true, message: "Song liked successfully", alreadyLiked: false };
    }),

  /**
   * Unlike a song
   */
  unlike: protectedProcedure
    .input(z.object({
      songId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .delete(likedSongs)
        .where(
          and(
            eq(likedSongs.userId, ctx.user.id),
            eq(likedSongs.songId, input.songId)
          )
        );

      return { success: true, message: "Song unliked successfully" };
    }),

  /**
   * Get liked songs count
   */
  getCount: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select({ count: likedSongs.id })
        .from(likedSongs)
        .where(eq(likedSongs.userId, ctx.user.id));

      return { count: result.length };
    }),

  /**
   * Search liked songs
   */
  search: protectedProcedure
    .input(z.object({
      query: z.string().min(1),
      limit: z.number().min(1).max(50).optional().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Simple search implementation - in production, use full-text search
      const songs = await db
        .select()
        .from(likedSongs)
        .where(eq(likedSongs.userId, ctx.user.id))
        .limit(input.limit);

      // Filter by query (client-side for now)
      const filtered = songs.filter(song =>
        song.songTitle.toLowerCase().includes(input.query.toLowerCase()) ||
        song.artist.toLowerCase().includes(input.query.toLowerCase()) ||
        (song.album && song.album.toLowerCase().includes(input.query.toLowerCase()))
      );

      return { songs: filtered };
    }),

  /**
   * Get recently liked songs
   */
  getRecent: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(20).optional().default(10),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const songs = await db
        .select()
        .from(likedSongs)
        .where(eq(likedSongs.userId, ctx.user.id))
        .orderBy(desc(likedSongs.likedAt))
        .limit(input.limit);

      return { songs };
    }),
});

export type LikedSongsRouter = typeof likedSongsRouter;
