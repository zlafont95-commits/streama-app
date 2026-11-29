/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { z } from "zod";
import { and, desc, eq, inArray, or } from "drizzle-orm";
import { friendActivities, userFriendships, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";

/**
 * The legacy social route retains only account-scoped activity shared with accepted friends.
 * Friend discovery, requests, groups, sharing, reactions, blocking, and social statistics
 * are unavailable until Streama has persisted, authorized social-domain models and moderation.
 */
export const socialRouter = router({
  getFriendActivity: protectedProcedure
    .input(z.object({
      limit: z.number().int().min(1).max(50).default(20),
      offset: z.number().int().nonnegative().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const connections = await db.select().from(userFriendships).where(and(
        eq(userFriendships.status, "accepted"),
        or(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, ctx.user.id)),
      ));
      const friendIds = connections.map(connection => connection.requesterId === ctx.user.id ? connection.recipientId : connection.requesterId);
      if (!friendIds.length) return { activities: [], total: 0 };

      const rows = await db.select({
        id: friendActivities.id,
        userId: friendActivities.userId,
        activityType: friendActivities.activityType,
        title: friendActivities.title,
        detail: friendActivities.detail,
        createdAt: friendActivities.createdAt,
        userName: users.name,
      }).from(friendActivities).leftJoin(users, eq(friendActivities.userId, users.id))
        .where(inArray(friendActivities.userId, friendIds)).orderBy(desc(friendActivities.createdAt));

      const activities = rows.map(row => ({
        userId: String(row.userId),
        userName: row.userName ?? "Name unavailable",
        activity: {
          type: row.activityType === "video" ? "video" as const : row.activityType === "song" ? "track" as const : "podcast" as const,
          title: row.title,
          artist: row.detail || undefined,
        },
        timestamp: row.createdAt.toISOString(),
      }));
      return { activities: activities.slice(input.offset, input.offset + input.limit), total: activities.length };
    }),

  status: protectedProcedure.query(() => ({
    available: false,
    availableFeature: "accepted-friend activity shared through persisted records",
    message: "Social discovery, relationships, groups, shares, reactions, and social statistics are unavailable until Streama implements persisted authorized social models and moderation.",
  })),
});

export type SocialRouter = typeof socialRouter;
