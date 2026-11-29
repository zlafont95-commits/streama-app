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
import { collaborativeMusicQueues, queueParticipants, queueTracks, users } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { realtimeManager } from "../services/realtimeSubscriptions";

function emitDJInvalidation(queueId: string) {
  void (async () => {
    const db = await getDb();
    if (!db) return;
    const participants = await db.select({ userId: queueParticipants.userId }).from(queueParticipants).where(eq(queueParticipants.queueId, queueId));
    participants.forEach(({ userId }) => {
      realtimeManager.sendToUser(String(userId), { type: "dj_mode", action: "updated", data: { source: "collaborative_queue" } });
    });
    realtimeManager.broadcast(`queue:${queueId}`, { type: "dj_mode", action: "updated", data: { source: "collaborative_queue" } });
  })().catch(error => console.error("[DJ Mode] Failed to emit a realtime invalidation", error));
}

/**
 * DJ Mode for Collaborative Music Queue
 * Host-controlled playback with advanced controls
 */

export const djModeRouter = router({
  /**
   * Enable DJ Mode
   * Only the host can enable DJ mode
   */
  enableDJMode: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        settings: z.object({
          allowGuestSkip: z.boolean().default(false),
          allowGuestVote: z.boolean().default(true),
          allowGuestAdd: z.boolean().default(true),
          autoPlayNext: z.boolean().default(true),
          crossfadeDuration: z.number().min(0).max(10).default(3), // seconds
          volumeControl: z.enum(["host_only", "all_users"]).default("host_only"),
          skipThreshold: z.number().min(1).max(100).default(50), // % of users needed to skip
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, settings } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the host can enable DJ mode");
      }

      // Enable DJ mode with settings
      await db
        .update(collaborativeMusicQueues)
        .set({
          isDJMode: true,
          djSettings: JSON.stringify(settings),
        })
        .where(eq(collaborativeMusicQueues.id, queueId));
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "DJ mode enabled",
        settings,
      };
    }),

  /**
   * Disable DJ Mode
   */
  disableDJMode: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the host can disable DJ mode");
      }

      await db
        .update(collaborativeMusicQueues)
        .set({
          isDJMode: false,
          djSettings: null,
        })
        .where(eq(collaborativeMusicQueues.id, queueId));
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "DJ mode disabled",
      };
    }),

  /**
   * Update DJ Settings
   */
  updateDJSettings: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        settings: z.object({
          allowGuestSkip: z.boolean().optional(),
          allowGuestVote: z.boolean().optional(),
          allowGuestAdd: z.boolean().optional(),
          autoPlayNext: z.boolean().optional(),
          crossfadeDuration: z.number().min(0).max(10).optional(),
          volumeControl: z.enum(["host_only", "all_users"]).optional(),
          skipThreshold: z.number().min(1).max(100).optional(),
        }),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, settings } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the host can update DJ settings");
      }

      // Merge with existing settings
      const currentSettings = queue[0].djSettings
        ? JSON.parse(queue[0].djSettings as string)
        : {};
      const updatedSettings = { ...currentSettings, ...settings };

      await db
        .update(collaborativeMusicQueues)
        .set({
          djSettings: JSON.stringify(updatedSettings),
        })
        .where(eq(collaborativeMusicQueues.id, queueId));
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "DJ settings updated",
        settings: updatedSettings,
      };
    }),

  /**
   * Force Skip Track (DJ/Host only)
   */
  forceSkip: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        trackId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, trackId } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the DJ/host can force skip");
      }

      // Mark track as skipped
      await db
        .update(queueTracks)
        .set({
          status: "skipped",
        })
        .where(
          and(
            eq(queueTracks.queueId, queueId),
            eq(queueTracks.id, trackId)
          )
        );
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "Track skipped by DJ",
      };
    }),

  /**
   * Reorder Queue (DJ/Host only)
   */
  reorderQueue: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        trackOrder: z.array(z.string()), // Array of track IDs in new order
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, trackOrder } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the DJ/host can reorder the queue");
      }

      // Update position for each track
      for (let i = 0; i < trackOrder.length; i++) {
        await db
          .update(queueTracks)
          .set({
            position: i,
          })
          .where(
            and(
              eq(queueTracks.queueId, queueId),
              eq(queueTracks.id, trackOrder[i])
            )
          );
      }
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "Queue reordered",
      };
    }),

  /**
   * Remove Track (DJ/Host only)
   */
  removeTrack: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        trackId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, trackId } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the DJ/host can remove tracks");
      }

      // Remove track from queue
      await db
        .update(queueTracks)
        .set({
          status: "removed",
        })
        .where(
          and(
            eq(queueTracks.queueId, queueId),
            eq(queueTracks.id, trackId)
          )
        );
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "Track removed from queue",
      };
    }),

  /**
   * Set Volume (DJ/Host only or all users based on settings)
   */
  setVolume: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        volume: z.number().min(0).max(100),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, volume } = input;

      // Get queue and settings
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      const isHost = queue[0].hostId === ctx.user.id;
      if (!isHost) {
        const membership = await db
          .select()
          .from(queueParticipants)
          .where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, ctx.user.id)))
          .limit(1);
        if (!membership[0]) {
          throw new Error("Join this queue before controlling its volume");
        }
      }

      const settings = queue[0].djSettings
        ? JSON.parse(queue[0].djSettings as string)
        : {};

      // Check permissions
      if (settings.volumeControl === "host_only" && !isHost) {
        throw new Error("Only the DJ/host can control volume");
      }

      // Update queue volume
      await db
        .update(collaborativeMusicQueues)
        .set({
          currentVolume: volume,
        })
        .where(eq(collaborativeMusicQueues.id, queueId));
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: "Volume updated",
        volume,
      };
    }),

  /**
   * Get DJ Mode Status
   */
  getDJModeStatus: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const { queueId } = input;

      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        return null;
      }

      if (queue[0].hostId !== ctx.user.id) {
        const membership = await db
          .select()
          .from(queueParticipants)
          .where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, ctx.user.id)))
          .limit(1);
        if (!membership[0]) {
          throw new Error("Join this queue before viewing DJ mode status");
        }
      }

      const settings = queue[0].djSettings
        ? JSON.parse(queue[0].djSettings as string)
        : null;

      return {
        isDJMode: queue[0].isDJMode,
        hostId: queue[0].hostId,
        isHost: queue[0].hostId === ctx.user.id,
        settings,
        currentVolume: queue[0].currentVolume ?? null,
      };
    }),

  /**
   * Transfer DJ Role
   */
  transferDJ: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
        newHostId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { queueId, newHostId } = input;

      // Verify current user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        throw new Error("Queue not found");
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the current DJ/host can transfer the role");
      }

      // Verify new host exists
      const newHost = await db
        .select()
        .from(users)
        .where(eq(users.id, newHostId))
        .limit(1);

      if (!newHost[0]) {
        throw new Error("New host not found");
      }

      const newHostMembership = await db
        .select()
        .from(queueParticipants)
        .where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, newHostId)))
        .limit(1);
      if (!newHostMembership[0]) {
        throw new Error("New host must be an existing queue participant");
      }

      // Transfer DJ role
      await db
        .update(queueParticipants)
        .set({ role: "guest" })
        .where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, ctx.user.id)));
      await db
        .update(queueParticipants)
        .set({ role: "host" })
        .where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, newHostId)));
      await db
        .update(collaborativeMusicQueues)
        .set({
          hostId: newHostId,
        })
        .where(eq(collaborativeMusicQueues.id, queueId));
      emitDJInvalidation(queueId);

      return {
        success: true,
        message: `DJ role transferred to ${newHost[0].name}`,
        newHostId,
      };
    }),

  /**
   * Get DJ Analytics
   */
  getDJAnalytics: protectedProcedure
    .input(
      z.object({
        queueId: z.string(),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");

      const { queueId } = input;

      // Verify user is the host
      const queue = await db
        .select()
        .from(collaborativeMusicQueues)
        .where(eq(collaborativeMusicQueues.id, queueId))
        .limit(1);

      if (!queue[0]) {
        return null;
      }

      if (queue[0].hostId !== ctx.user.id) {
        throw new Error("Only the DJ/host can view analytics");
      }

      // Get queue tracks
      const tracks = await db
        .select()
        .from(queueTracks)
        .where(eq(queueTracks.queueId, queueId));

      const totalTracks = tracks.length;
      const playedTracks = tracks.filter((t) => t.status === "played").length;
      const skippedTracks = tracks.filter((t) => t.status === "skipped").length;
      const pendingTracks = tracks.filter((t) => t.status === "pending").length;

      return {
        totalTracks,
        playedTracks,
        skippedTracks,
        pendingTracks,
        skipRate: totalTracks > 0 ? (skippedTracks / totalTracks) * 100 : 0,
        completionRate: totalTracks > 0 ? (playedTracks / totalTracks) * 100 : 0,
      };
    }),
});
