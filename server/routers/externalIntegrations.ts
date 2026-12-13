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
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import {
  externalAppIntegrations,
} from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

function providerConfigurationRequired(provider: string): never {
  throw new TRPCError({
    code: "PRECONDITION_FAILED",
    message: `${provider} connection is unavailable until its server-side provider configuration is completed. No provider token was accepted or stored.`,
  });
}

/** External integration status APIs. Provider secrets are never accepted from browser callers. */

export const externalIntegrationsRouter = router({
  /**
   * Connect Social Media Account
   * Facebook, Instagram, Twitter, TikTok
   */
  connectSocialMedia: protectedProcedure
    .input(
      z.object({
        platform: z.enum(["facebook", "instagram", "twitter", "tiktok"]),
      })
    )
    .mutation(({ input }) => providerConfigurationRequired(input.platform)),

  /**
   * Connect Music Service
   * Spotify, Apple Music, SoundCloud, YouTube Music
   */
  connectMusicService: protectedProcedure
    .input(
      z.object({
        service: z.enum(["spotify", "apple_music", "soundcloud", "youtube_music"]),
      })
    )
    .mutation(({ input }) => providerConfigurationRequired(input.service)),

  /**
   * Connect Communication App
   * Discord, Telegram, WhatsApp
   */
  connectCommunicationApp: protectedProcedure
    .input(
      z.object({
        app: z.enum(["discord", "telegram", "whatsapp"]),
      })
    )
    .mutation(({ input }) => providerConfigurationRequired(input.app)),

  /**
   * Connect Cloud Storage
   * Google Drive, Dropbox, iCloud
   */
  connectCloudStorage: protectedProcedure
    .input(
      z.object({
        storage: z.enum(["google_drive", "dropbox", "icloud"]),
      })
    )
    .mutation(({ input }) => providerConfigurationRequired(input.storage)),

  /**
   * Get All Connected Apps
   */
  getConnectedApps: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Integration records are unavailable.",
      });
    }

    const integrations = await db
      .select()
      .from(externalAppIntegrations)
      .where(
        and(
          eq(externalAppIntegrations.userId, ctx.user.id),
          eq(externalAppIntegrations.isConnected, true)
        )
      );

    // Expose only display-safe connection metadata. Provider tokens and external
    // account identifiers must remain server-side.
    const displaySafeIntegrations = integrations.map(({ id, appName, isConnected, expiresAt, createdAt, updatedAt }) => ({
      id,
      appName,
      isConnected,
      expiresAt,
      createdAt,
      updatedAt,
    }));

    // Group by category
    const grouped = {
      socialMedia: displaySafeIntegrations.filter((i) =>
        ["facebook", "instagram", "twitter", "tiktok"].includes(i.appName)
      ),
      musicServices: displaySafeIntegrations.filter((i) =>
        ["spotify", "apple_music", "soundcloud", "youtube_music"].includes(
          i.appName
        )
      ),
      communication: displaySafeIntegrations.filter((i) =>
        ["discord", "telegram", "whatsapp"].includes(i.appName)
      ),
      cloudStorage: displaySafeIntegrations.filter((i) =>
        ["google_drive", "dropbox", "icloud"].includes(i.appName)
      ),
    };

    return grouped;
  }),

  /**
   * Disconnect App
   */
  disconnectApp: protectedProcedure
    .input(
      z.object({
        appName: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      await db
        .update(externalAppIntegrations)
        .set({ isConnected: false, accessToken: null, refreshToken: null, expiresAt: null })
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, input.appName)
          )
        );

      return {
        success: true,
        message: `${input.appName} disconnected successfully`,
      };
    }),

  /**
   * Refresh Access Token
   * For services that support token refresh
   */
  refreshAccessToken: protectedProcedure
    .input(
      z.object({
        appName: z.string().min(1).max(100),
      })
    )
    .mutation(({ input }) => providerConfigurationRequired(input.appName)),

  /**
   * Sync Playlists from Music Service
   */
  syncPlaylists: protectedProcedure
    .input(
      z.object({
        service: z.enum(["spotify", "apple_music", "soundcloud", "youtube_music"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get integration
      const integration = await db
        .select()
        .from(externalAppIntegrations)
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, input.service),
            eq(externalAppIntegrations.isConnected, true)
          )
        )
        .limit(1);

      if (!integration[0]) {
        throw new Error(`${input.service} not connected`);
      }

      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: `Playlist sync for ${input.service} is unavailable until its provider integration is configured. No content was imported.`,
      });
    }),

  /**
   * Share to Social Media
   */
  shareToSocial: protectedProcedure
    .input(
      z.object({
        platform: z.enum(["facebook", "instagram", "twitter", "tiktok"]),
        contentType: z.enum(["track", "playlist", "podcast", "video"]),
        contentId: z.string(),
        message: z.string().optional(),
        mediaUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { platform, contentType, contentId, message, mediaUrl } = input;

      // Get integration
      const integration = await db
        .select()
        .from(externalAppIntegrations)
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, platform),
            eq(externalAppIntegrations.isConnected, true)
          )
        )
        .limit(1);

      if (!integration[0]) {
        throw new Error(`${platform} not connected`);
      }

      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: `Sharing to ${platform} is unavailable until its provider integration is configured. No post was created.`,
      });
    }),

  /**
   * Send to Communication App
   */
  sendToCommunicationApp: protectedProcedure
    .input(
      z.object({
        app: z.enum(["discord", "telegram", "whatsapp"]),
        recipientId: z.string(),
        contentType: z.enum(["track", "playlist", "podcast", "video"]),
        contentId: z.string(),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { app, recipientId, contentType, contentId, message } = input;

      // Get integration
      const integration = await db
        .select()
        .from(externalAppIntegrations)
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, app),
            eq(externalAppIntegrations.isConnected, true)
          )
        )
        .limit(1);

      if (!integration[0]) {
        throw new Error(`${app} not connected`);
      }

      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: `Sending through ${app} is unavailable until its provider integration is configured. No message was sent.`,
      });
    }),

  /**
   * Backup to Cloud Storage
   */
  backupToCloud: protectedProcedure
    .input(
      z.object({
        storage: z.enum(["google_drive", "dropbox", "icloud"]),
        dataType: z.enum(["playlists", "liked_songs", "listening_history", "all"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { storage, dataType } = input;

      // Get integration
      const integration = await db
        .select()
        .from(externalAppIntegrations)
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, storage),
            eq(externalAppIntegrations.isConnected, true)
          )
        )
        .limit(1);

      if (!integration[0]) {
        throw new Error(`${storage} not connected`);
      }

      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: `Backup to ${storage} is unavailable until its provider integration is configured. No backup was created.`,
      });
    }),

  /**
   * Restore from Cloud Storage
   */
  restoreFromCloud: protectedProcedure
    .input(
      z.object({
        storage: z.enum(["google_drive", "dropbox", "icloud"]),
        backupUrl: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const { storage, backupUrl } = input;

      // Get integration
      const integration = await db
        .select()
        .from(externalAppIntegrations)
        .where(
          and(
            eq(externalAppIntegrations.userId, ctx.user.id),
            eq(externalAppIntegrations.appName, storage),
            eq(externalAppIntegrations.isConnected, true)
          )
        )
        .limit(1);

      if (!integration[0]) {
        throw new Error(`${storage} not connected`);
      }

      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: `Restore from ${storage} is unavailable until its provider integration is configured. No data was restored.`,
      });
    }),

  /**
   * Get Integration Statistics
   */
  getIntegrationStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Integration records are unavailable.",
      });
    }

    const integrations = await db
      .select()
      .from(externalAppIntegrations)
      .where(eq(externalAppIntegrations.userId, ctx.user.id));

    const active = integrations.filter((i) => i.isConnected);

    return {
      totalConnections: integrations.length,
      activeConnections: active.length,
      categories: {
        socialMedia: active.filter((i) =>
          ["facebook", "instagram", "twitter", "tiktok"].includes(i.appName)
        ).length,
        musicServices: active.filter((i) =>
          ["spotify", "apple_music", "soundcloud", "youtube_music"].includes(
            i.appName
          )
        ).length,
        communication: active.filter((i) =>
          ["discord", "telegram", "whatsapp"].includes(i.appName)
        ).length,
        cloudStorage: active.filter((i) =>
          ["google_drive", "dropbox", "icloud"].includes(i.appName)
        ).length,
      },
    };
  }),
});
