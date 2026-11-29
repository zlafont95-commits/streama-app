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
import { router, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import { playlists, likedSongs, listeningHistory } from "../../drizzle/schema";
import { and, eq, desc } from "drizzle-orm";
import { recordCompanionInteraction } from "../services/companionService";
import { realtimeManager } from "../services/realtimeSubscriptions";

function sendPlaylistInvalidation(userId: number): void {
  realtimeManager.sendToUser(String(userId), { type: "playlist", action: "updated", data: { source: "account_playlist" } });
}

export const playlistRouter = router({
  // Create a new playlist
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        songs: z.array(z.any()).optional(),
        isPublic: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(playlists).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description || "",
        songs: JSON.stringify(input.songs || []),
        isPublic: input.isPublic || false,
      });

      await recordCompanionInteraction(ctx.user.id, "playlist_updated", { source: "playlist_create" }).catch(error => {
        console.warn("[Companion] Could not record playlist progression:", error);
      });
      sendPlaylistInvalidation(ctx.user.id);

      return { success: true };
    }),

  // Get user's playlists
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const userPlaylists = await db
      .select()
      .from(playlists)
      .where(eq(playlists.userId, ctx.user.id))
      .orderBy(desc(playlists.updatedAt));

    return userPlaylists.map((p) => ({
      ...p,
      songs: p.songs ? JSON.parse(p.songs as string) : [],
    }));
  }),

  // Get a specific playlist
  getById: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const result = await db
        .select()
        .from(playlists)
        .where(eq(playlists.id, input.id))
        .limit(1);

      if (result.length === 0) {
        throw new Error("Playlist not found");
      }

      const playlist = result[0];

      // Check if user owns the playlist or if it's public
      if (playlist.userId !== ctx.user.id && !playlist.isPublic) {
        throw new Error("Access denied");
      }

      return {
        ...playlist,
        songs: playlist.songs ? JSON.parse(playlist.songs as string) : [],
      };
    }),

  // Update a playlist
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).max(255).optional(),
        description: z.string().optional(),
        songs: z.array(z.any()).optional(),
        isPublic: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const ownedPlaylist = await db
        .select({ id: playlists.id })
        .from(playlists)
        .where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)))
        .limit(1);
      if (!ownedPlaylist[0]) throw new Error("Playlist not found or access denied");

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.songs !== undefined) updateData.songs = JSON.stringify(input.songs);
      if (input.isPublic !== undefined) updateData.isPublic = input.isPublic;

      await db
        .update(playlists)
        .set(updateData)
        .where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)));

      if (input.songs !== undefined) {
        await recordCompanionInteraction(ctx.user.id, "playlist_updated", { source: "playlist_update" }).catch(error => {
          console.warn("[Companion] Could not record playlist progression:", error);
        });
      }
      sendPlaylistInvalidation(ctx.user.id);

      return { success: true };
    }),

  // Delete a playlist
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const ownedPlaylist = await db
        .select({ id: playlists.id })
        .from(playlists)
        .where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)))
        .limit(1);
      if (!ownedPlaylist[0]) throw new Error("Playlist not found or access denied");

      await db
        .delete(playlists)
        .where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)));
      sendPlaylistInvalidation(ctx.user.id);

      return { success: true };
    }),
});
