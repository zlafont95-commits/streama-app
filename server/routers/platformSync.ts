/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of Streama, a proprietary music streaming platform.
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * Unauthorized copying, modification, distribution, or commercial use is prohibited
 * without prior written permission from Zachary Lafontaine and a signed license.
 */

import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";

const platformSchema = z.enum(["spotify", "apple_music", "youtube_music"]);

const providerConfigurationRequired = (operation: string): never => {
  throw new TRPCError({
    code: "PRECONDITION_FAILED",
    message: `${operation} is unavailable until Streama has a server-managed provider integration with durable credential storage and scheduled execution.`,
  });
};

const unavailableState = () => ({
  configured: false,
  reason:
    "Platform synchronization is unavailable until Streama has a server-managed provider integration with durable credential storage and scheduled execution.",
});

/**
 * Platform synchronization is intentionally disabled until a provider-specific OAuth
 * integration and durable scheduled-job design are implemented. This prevents browser
 * token ingestion, in-memory credential retention, simulated sync outcomes, and timers
 * that disappear when the application instance restarts.
 */
export const platformSyncRouter = router({
  connectPlatform: protectedProcedure
    .input(z.object({ platform: platformSchema }))
    .mutation(({ input }) => providerConfigurationRequired(`Connecting ${input.platform}`)),

  disconnectPlatform: protectedProcedure
    .input(z.object({ platform: platformSchema }))
    .mutation(({ input }) => providerConfigurationRequired(`Disconnecting ${input.platform}`)),

  getConnectedPlatforms: protectedProcedure.query(() => ({
    data: [],
    availability: unavailableState(),
  })),

  syncPlaylists: protectedProcedure
    .input(z.object({ platform: platformSchema }))
    .mutation(({ input }) => providerConfigurationRequired(`Playlist synchronization for ${input.platform}`)),

  syncLikedSongs: protectedProcedure
    .input(z.object({ platform: platformSchema }))
    .mutation(({ input }) => providerConfigurationRequired(`Liked-song synchronization for ${input.platform}`)),

  syncHistory: protectedProcedure
    .input(z.object({ platform: platformSchema }))
    .mutation(({ input }) => providerConfigurationRequired(`Listening-history synchronization for ${input.platform}`)),

  syncCrossDevice: protectedProcedure.mutation(() =>
    providerConfigurationRequired("Cross-device synchronization")
  ),

  getSyncStatus: protectedProcedure
    .input(z.object({ jobId: z.string().trim().min(1).max(128) }))
    .query(() => ({
      error: unavailableState().reason,
    })),

  getUserSyncJobs: protectedProcedure.query(() => ({
    data: [],
    availability: unavailableState(),
  })),
});
