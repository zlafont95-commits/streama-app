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
import { collaborativePlaylistActivities, videos, videoMixPlaylists, collaborativePlaylists, playlists, userFriendships, users } from "../../drizzle/schema";
import { eq, desc, and, or, sql } from "drizzle-orm";
import { broadcastCollaborativePlaylistUpdate } from "../services/realtimeSubscriptions";

type CollaborationRole = "owner" | "editor" | "viewer";

async function getPlaylistAccess(db: any, playlistId: number, userId: number): Promise<CollaborationRole | null> {
  const playlist = await db.select().from(playlists).where(eq(playlists.id, playlistId)).limit(1);
  if (!playlist[0]) return null;
  if (playlist[0].userId === userId) return "owner";

  const collaboration = await db
    .select()
    .from(collaborativePlaylists)
    .where(and(eq(collaborativePlaylists.playlistId, playlistId), eq(collaborativePlaylists.userId, userId)))
    .limit(1);
  return collaboration[0]?.role ?? null;
}

async function requirePlaylistAccess(db: any, playlistId: number, userId: number, allowed: CollaborationRole[]) {
  const role = await getPlaylistAccess(db, playlistId, userId);
  if (!role || !allowed.includes(role)) throw new Error("You do not have permission to modify this collaborative playlist.");
  return role;
}

async function recordCollaborationActivity(
  db: any,
  playlistId: number,
  actorId: number,
  action: "collaborator_invited" | "collaborator_removed" | "collaborator_role_changed" | "tracks_updated",
  metadata: Record<string, unknown>,
) {
  await db.insert(collaborativePlaylistActivities).values({
    playlistId,
    actorId,
    action,
    metadata: JSON.stringify(metadata),
  });
}

export const videoRouter = router({
  // ============================================
  // VIDEO MANAGEMENT
  // ============================================

  // Upload/Add a video
  addVideo: protectedProcedure
    .input(
      z.object({
        videoId: z.string(),
        title: z.string(),
        artist: z.string(),
        thumbnail: z.string().optional(),
        duration: z.number().optional(),
        isPublic: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(videos).values({
        videoId: input.videoId,
        title: input.title,
        artist: input.artist,
        thumbnail: input.thumbnail,
        duration: input.duration,
        uploadedBy: ctx.user.id,
        isPublic: input.isPublic ?? true,
      });

      return { success: true };
    }),

  // Get all videos
  getAllVideos: protectedProcedure
    .input(z.object({ limit: z.number().optional() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const limit = input.limit || 50;

      return await db
        .select()
        .from(videos)
        .where(eq(videos.isPublic, true))
        .orderBy(desc(videos.createdAt))
        .limit(limit);
    }),

  // Get user's uploaded videos
  getMyVideos: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    return await db
      .select()
      .from(videos)
      .where(eq(videos.uploadedBy, ctx.user.id))
      .orderBy(desc(videos.createdAt));
  }),

  // Increment video views
  incrementViews: protectedProcedure
    .input(z.object({ videoId: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(videos)
        .set({ views: sql`${videos.views} + 1` })
        .where(eq(videos.videoId, input.videoId));

      return { success: true };
    }),

  // ============================================
  // VIDEO MIX PLAYLISTS
  // ============================================

  // Create video mix playlist
  createVideoMix: protectedProcedure
    .input(
      z.object({
        name: z.string(),
        description: z.string().optional(),
        videos: z.array(z.any()),
        isPublic: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db.insert(videoMixPlaylists).values({
        name: input.name,
        description: input.description || "",
        createdBy: ctx.user.id,
        videos: JSON.stringify(input.videos),
        isPublic: input.isPublic ?? true,
      });

      return { success: true };
    }),

  // Get all public video mixes
  getAllVideoMixes: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const mixes = await db
      .select()
      .from(videoMixPlaylists)
      .where(eq(videoMixPlaylists.isPublic, true))
      .orderBy(desc(videoMixPlaylists.views));

    return mixes.map((mix) => ({
      ...mix,
      videos: mix.videos ? JSON.parse(mix.videos as string) : [],
    }));
  }),

  // Get user's video mixes
  getMyVideoMixes: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const mixes = await db
      .select()
      .from(videoMixPlaylists)
      .where(eq(videoMixPlaylists.createdBy, ctx.user.id))
      .orderBy(desc(videoMixPlaylists.createdAt));

    return mixes.map((mix) => ({
      ...mix,
      videos: mix.videos ? JSON.parse(mix.videos as string) : [],
    }));
  }),

  // ============================================
  // COLLABORATIVE PLAYLISTS
  // ============================================

  // Invite user to collaborate on playlist
  inviteCollaborator: protectedProcedure
    .input(
      z.object({
        playlistId: z.number(),
        userId: z.number(),
        role: z.enum(["editor", "viewer"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Check if user owns the playlist
      await requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner"]);
      if (input.userId === ctx.user.id) throw new Error("Playlist owners cannot invite themselves as collaborators.");

      const invitee = await db.select({ id: users.id }).from(users).where(eq(users.id, input.userId)).limit(1);
      if (!invitee[0]) throw new Error("Collaborator user was not found.");
      const [blocked] = await db.select({ id: userFriendships.id }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), or(
        and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
        and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
      ))).limit(1);
      if (blocked) throw new Error("This collaborator invitation is unavailable.");

      const existing = await db
        .select()
        .from(collaborativePlaylists)
        .where(and(eq(collaborativePlaylists.playlistId, input.playlistId), eq(collaborativePlaylists.userId, input.userId)))
        .limit(1);

      if (existing[0]) {
        await db
          .update(collaborativePlaylists)
          .set({ role: input.role })
          .where(eq(collaborativePlaylists.id, existing[0].id));
      } else {
        await db.insert(collaborativePlaylists).values({ playlistId: input.playlistId, userId: input.userId, role: input.role });
      }

      const action = existing[0] ? "collaborator_role_changed" : "collaborator_invited";
      await recordCollaborationActivity(db, input.playlistId, ctx.user.id, action, { userId: input.userId, role: input.role });
      broadcastCollaborativePlaylistUpdate(input.playlistId, existing[0] ? "member_role_changed" : "member_invited", { userId: input.userId, role: input.role });
      return { success: true, updated: Boolean(existing[0]) };
    }),

  // Get collaborative playlists user has access to
  getCollaborativePlaylists: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const collabs = await db
      .select()
      .from(collaborativePlaylists)
      .where(eq(collaborativePlaylists.userId, ctx.user.id));

    const playlistIds = collabs.map((c) => c.playlistId);

    if (playlistIds.length === 0) return [];

    const playlistsData = await db
      .select()
      .from(playlists)
      .where(sql`${playlists.id} IN (${sql.join(playlistIds.map((id) => sql`${id}`), sql`, `)})`);

    return playlistsData.map((p) => ({
      ...p,
      songs: p.songs ? JSON.parse(p.songs as string) : [],
      role: collabs.find((c) => c.playlistId === p.id)?.role,
    }));
  }),

  getMyCollaborativeActivity: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    const [owned, collaborations] = await Promise.all([
      db.select({ id: playlists.id }).from(playlists).where(eq(playlists.userId, ctx.user.id)),
      db.select({ playlistId: collaborativePlaylists.playlistId }).from(collaborativePlaylists).where(eq(collaborativePlaylists.userId, ctx.user.id)),
    ]);
    const playlistIds = Array.from(new Set([...owned.map(playlist => playlist.id), ...collaborations.map(collaboration => collaboration.playlistId)]));
    if (playlistIds.length === 0) return [];

    const activities = await db
      .select({
        id: collaborativePlaylistActivities.id,
        playlistId: collaborativePlaylistActivities.playlistId,
        action: collaborativePlaylistActivities.action,
        metadata: collaborativePlaylistActivities.metadata,
        createdAt: collaborativePlaylistActivities.createdAt,
        actorName: users.name,
      })
      .from(collaborativePlaylistActivities)
      .innerJoin(users, eq(collaborativePlaylistActivities.actorId, users.id))
      .where(sql`${collaborativePlaylistActivities.playlistId} IN (${sql.join(playlistIds.map(id => sql`${id}`), sql`, `)})`)
      .orderBy(desc(collaborativePlaylistActivities.createdAt))
      .limit(12);

    return activities.map(activity => ({
      ...activity,
      metadata: activity.metadata ? JSON.parse(activity.metadata) : {},
    }));
  }),

  // Remove collaborator from playlist
  removeCollaborator: protectedProcedure
    .input(
      z.object({
        playlistId: z.number(),
        userId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner"]);

      await db
        .delete(collaborativePlaylists)
        .where(
          and(
            eq(collaborativePlaylists.playlistId, input.playlistId),
            eq(collaborativePlaylists.userId, input.userId)
          )
        );

      await recordCollaborationActivity(db, input.playlistId, ctx.user.id, "collaborator_removed", { userId: input.userId });
      broadcastCollaborativePlaylistUpdate(input.playlistId, "member_removed", { userId: input.userId });
      return { success: true };
    }),

  updateCollaboratorRole: protectedProcedure
    .input(z.object({ playlistId: z.number(), userId: z.number(), role: z.enum(["editor", "viewer"]) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner"]);
      const result = await db
        .update(collaborativePlaylists)
        .set({ role: input.role })
        .where(and(eq(collaborativePlaylists.playlistId, input.playlistId), eq(collaborativePlaylists.userId, input.userId)));
      if (!(result as any)[0]?.affectedRows) throw new Error("Collaborator was not found.");
      await recordCollaborationActivity(db, input.playlistId, ctx.user.id, "collaborator_role_changed", { userId: input.userId, role: input.role });
      broadcastCollaborativePlaylistUpdate(input.playlistId, "member_role_changed", { userId: input.userId, role: input.role });
      return { success: true };
    }),

  updateCollaborativePlaylistTracks: protectedProcedure
    .input(z.object({ playlistId: z.number(), songs: z.array(z.record(z.string(), z.unknown())).max(1_000) }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await requirePlaylistAccess(db, input.playlistId, ctx.user.id, ["owner", "editor"]);
      await db.update(playlists).set({ songs: JSON.stringify(input.songs) }).where(eq(playlists.id, input.playlistId));
      await recordCollaborationActivity(db, input.playlistId, ctx.user.id, "tracks_updated", { trackCount: input.songs.length });
      broadcastCollaborativePlaylistUpdate(input.playlistId, "tracks_updated", { userId: ctx.user.id, trackCount: input.songs.length });
      return { success: true, trackCount: input.songs.length };
    }),

  // Get trending videos
  getTrendingVideos: protectedProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable");

    return await db
      .select()
      .from(videos)
      .where(eq(videos.isPublic, true))
      .orderBy(desc(videos.views))
      .limit(20);
  }),
});
