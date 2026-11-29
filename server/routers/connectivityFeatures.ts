import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { externalAppIntegrations } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";

const platformCatalog = [
  { id: "spotify", name: "Spotify", category: "music_streaming" },
  { id: "apple_music", name: "Apple Music", category: "music_streaming" },
  { id: "youtube_music", name: "YouTube Music", category: "music_streaming" },
  { id: "soundcloud", name: "SoundCloud", category: "music_streaming" },
  { id: "twitter", name: "X", category: "social" },
  { id: "facebook", name: "Facebook", category: "social" },
  { id: "instagram", name: "Instagram", category: "social" },
  { id: "discord", name: "Discord", category: "communication" },
] as const;

const platformIdInput = z.string().trim().min(1).max(100);

function providerUnavailable(action: string): never {
  throw new TRPCError({
    code: "PRECONDITION_FAILED",
    message: `${action} is unavailable until a verified provider integration is configured. No external action was performed.`,
  });
}

export const connectivityFeaturesRouter = router({
  getAvailablePlatforms: publicProcedure.query(() => ({
    platforms: platformCatalog.map(platform => ({
      ...platform,
      requiresProviderConfiguration: true,
    })),
    total: platformCatalog.length,
  })),

  getConnectedPlatforms: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Connection storage is unavailable." });

    const connections = await db
      .select({
        id: externalAppIntegrations.id,
        platformId: externalAppIntegrations.appName,
        isConnected: externalAppIntegrations.isConnected,
        connectedAt: externalAppIntegrations.createdAt,
        lastUpdatedAt: externalAppIntegrations.updatedAt,
        expiresAt: externalAppIntegrations.expiresAt,
      })
      .from(externalAppIntegrations)
      .where(and(eq(externalAppIntegrations.userId, ctx.user.id), eq(externalAppIntegrations.isConnected, true)));

    return {
      platforms: connections,
      total: connections.length,
    };
  }),

  initiateOAuthConnection: protectedProcedure
    .input(z.object({ platformId: platformIdInput, redirectUrl: z.string().url() }))
    .mutation(({ input }) => providerUnavailable(`OAuth setup for ${input.platformId}`)),

  completeOAuthConnection: protectedProcedure
    .input(z.object({ platformId: platformIdInput, authCode: z.string().min(1), state: z.string().optional() }))
    .mutation(({ input }) => providerUnavailable(`OAuth completion for ${input.platformId}`)),

  disconnectPlatform: protectedProcedure
    .input(z.object({ platformId: platformIdInput }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Connection storage is unavailable." });

      const existing = await db
        .select({ id: externalAppIntegrations.id })
        .from(externalAppIntegrations)
        .where(and(
          eq(externalAppIntegrations.userId, ctx.user.id),
          eq(externalAppIntegrations.appName, input.platformId),
          eq(externalAppIntegrations.isConnected, true),
        ))
        .limit(1);

      if (!existing[0]) throw new TRPCError({ code: "NOT_FOUND", message: "No active connection was found for this account." });

      await db
        .update(externalAppIntegrations)
        .set({ isConnected: false })
        .where(eq(externalAppIntegrations.id, existing[0].id));

      return { success: true, platformId: input.platformId };
    }),

  getAvailableDevices: protectedProcedure.query(() => ({
    devices: [],
    total: 0,
    message: "Device discovery is unavailable until a verified casting provider is configured.",
  })),

  castToDevice: protectedProcedure
    .input(z.object({ deviceId: z.string().min(1), contentType: z.enum(["track", "playlist", "album", "video"]), contentId: z.string().min(1) }))
    .mutation(() => providerUnavailable("Casting")),

  stopCasting: protectedProcedure
    .input(z.object({ deviceId: z.string().min(1) }))
    .mutation(() => providerUnavailable("Casting control")),

  getDeviceStatus: protectedProcedure
    .input(z.object({ deviceId: z.string().min(1) }))
    .query(() => providerUnavailable("Device status")),

  syncAcrossDevices: protectedProcedure
    .input(z.object({ contentType: z.enum(["playlists", "likedSongs", "listeningHistory", "preferences"]), sourceDeviceId: z.string().optional(), targetDeviceIds: z.array(z.string().min(1)).min(1) }))
    .mutation(() => providerUnavailable("Cross-device sync")),
});
