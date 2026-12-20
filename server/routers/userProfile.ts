import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { accountPreferences, externalAppIntegrations, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { storagePut } from "../storage";
import { realtimeManager } from "../services/realtimeSubscriptions";

const ACCOUNT_IMAGE_MIME_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
const MAX_ACCOUNT_IMAGE_BYTES = 1_000_000;

function emitProfileInvalidation(userId: number) {
  realtimeManager.sendToUser(String(userId), {
    type: "profile",
    action: "updated",
    data: { source: "self_profile" },
  });
}

function emitSettingsInvalidation(userId: number) {
  realtimeManager.sendToUser(String(userId), {
    type: "settings",
    action: "updated",
    data: { source: "account_preferences" },
  });
}

function decodeAccountImageData(base64Data: string, label: string) {
  const normalized = base64Data.replace(/\s/g, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(normalized) || normalized.length % 4 !== 0) {
    throw new TRPCError({ code: "BAD_REQUEST", message: `The ${label} image data is not valid base64.` });
  }
  const bytes = Buffer.from(normalized, "base64");
  if (bytes.length === 0 || bytes.length > MAX_ACCOUNT_IMAGE_BYTES) {
    throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: `${label} images must be between 1 byte and 1 MB.` });
  }
  return bytes;
}

function unavailable(feature: string): never {
  throw new TRPCError({
    code: "PRECONDITION_FAILED",
    message: `${feature} is not available until Streama has a persisted account-settings model. No changes were made.`,
  });
}

function profileFor(user: typeof users.$inferSelect) {
  return {
    id: String(user.id),
    displayName: user.name?.trim() || "Streama member",
    email: user.email ?? null,
    subscriptionTier: user.subscriptionTier,
    subscriptionStatus: user.subscriptionStatus,
    points: user.points,
    avatarUrl: user.avatarUrl ?? null,
    coverImageUrl: user.coverImageUrl ?? null,
    createdAt: user.createdAt,
    lastSignedIn: user.lastSignedIn,
  };
}

async function getOwnedProfile(userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Profile storage is unavailable." });
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!result[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Account profile was not found." });
  return { db, user: result[0] };
}

export const userProfileRouter = router({
  getMyProfile: protectedProcedure.query(async ({ ctx }) => {
    const { user } = await getOwnedProfile(ctx.user.id);
    return profileFor(user);
  }),

  getProfile: protectedProcedure
    .input(z.object({ userId: z.string().optional() }))
    .query(async ({ ctx, input }) => {
      if (input.userId && input.userId !== String(ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Public profile visibility is not configured." });
      }
      const { user } = await getOwnedProfile(ctx.user.id);
      return profileFor(user);
    }),

  updateProfile: protectedProcedure
    .input(z.object({ displayName: z.string().trim().min(1).max(100) }))
    .mutation(async ({ ctx, input }) => {
      const { db } = await getOwnedProfile(ctx.user.id);
      await db.update(users).set({ name: input.displayName }).where(eq(users.id, ctx.user.id));
      emitProfileInvalidation(ctx.user.id);
      const { user } = await getOwnedProfile(ctx.user.id);
      return profileFor(user);
    }),

  uploadAvatar: protectedProcedure
    .input(z.object({
      base64Data: z.string().min(4).max(1_400_000),
      mimeType: z.enum(ACCOUNT_IMAGE_MIME_TYPES),
    }))
    .mutation(async ({ ctx, input }) => {
      const bytes = decodeAccountImageData(input.base64Data, "profile");
      const extension = input.mimeType === "image/jpeg" ? "jpg" : input.mimeType.split("/")[1];
      const key = `avatars/${ctx.user.id}/${randomUUID()}.${extension}`;
      const stored = await storagePut(key, bytes, input.mimeType);
      const { db } = await getOwnedProfile(ctx.user.id);
      await db.update(users).set({ avatarUrl: stored.url, avatarStorageKey: stored.key }).where(eq(users.id, ctx.user.id));
      emitProfileInvalidation(ctx.user.id);
      const { user } = await getOwnedProfile(ctx.user.id);
      return profileFor(user);
    }),
  uploadCoverImage: protectedProcedure
    .input(z.object({
      base64Data: z.string().min(4).max(1_400_000),
      mimeType: z.enum(ACCOUNT_IMAGE_MIME_TYPES),
    }))
    .mutation(async ({ ctx, input }) => {
      const bytes = decodeAccountImageData(input.base64Data, "cover");
      const extension = input.mimeType === "image/jpeg" ? "jpg" : input.mimeType.split("/")[1];
      const key = `profile-covers/${ctx.user.id}/${randomUUID()}.${extension}`;
      const stored = await storagePut(key, bytes, input.mimeType);
      const { db } = await getOwnedProfile(ctx.user.id);
      await db.update(users).set({ coverImageUrl: stored.url, coverImageStorageKey: stored.key }).where(eq(users.id, ctx.user.id));
      emitProfileInvalidation(ctx.user.id);
      const { user } = await getOwnedProfile(ctx.user.id);
      return profileFor(user);
    }),
  changeUsername: protectedProcedure.input(z.object({ newUsername: z.string().trim().min(3).max(30) })).mutation(() => unavailable("Username changes")),
  checkUsernameAvailability: protectedProcedure.input(z.object({ username: z.string().trim().min(3).max(30) })).query(() => unavailable("Username availability checks")),
  toggleFollow: protectedProcedure.input(z.object({ userId: z.string().min(1) })).mutation(() => unavailable("Following profiles")),
  getFollowers: protectedProcedure.input(z.object({ userId: z.string().min(1), limit: z.number().min(1).max(50).default(20), offset: z.number().min(0).default(0) })).query(() => unavailable("Follower lists")),
  getFollowing: protectedProcedure.input(z.object({ userId: z.string().min(1), limit: z.number().min(1).max(50).default(20), offset: z.number().min(0).default(0) })).query(() => unavailable("Following lists")),

  getPreferences: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Preference storage is unavailable." });
    const saved = await db.select().from(accountPreferences).where(eq(accountPreferences.userId, ctx.user.id)).limit(1);
    if (saved[0]) return { ...saved[0], persisted: true };
    return { theme: "system" as const, compactMode: false, autoplay: true, shareListeningActivity: false, persisted: false, updatedAt: null };
  }),
  updatePreferences: protectedProcedure
    .input(z.object({
      theme: z.enum(["system", "dark", "light"]).optional(),
      compactMode: z.boolean().optional(),
      autoplay: z.boolean().optional(),
      shareListeningActivity: z.boolean().optional(),
    }).refine(input => Object.values(input).some(value => value !== undefined), { message: "Choose at least one preference to update." }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Preference storage is unavailable." });
      await (db.insert(accountPreferences).values({ userId: ctx.user.id, ...input }) as any).onDuplicateKeyUpdate({ set: input });
      const saved = await db.select().from(accountPreferences).where(eq(accountPreferences.userId, ctx.user.id)).limit(1);
      if (!saved[0]) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Preferences could not be saved." });
      emitSettingsInvalidation(ctx.user.id);
      return { ...saved[0], persisted: true };
    }),
  getAudioSettings: protectedProcedure.query(() => unavailable("Audio settings")),
  updateAudioSettings: protectedProcedure.input(z.record(z.string(), z.unknown())).mutation(() => unavailable("Audio settings")),
  updateEqualizer: protectedProcedure.input(z.record(z.string(), z.unknown())).mutation(() => unavailable("Equalizer settings")),
  getPrivacySettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Privacy storage is unavailable." });
    const saved = await db.select().from(accountPreferences).where(eq(accountPreferences.userId, ctx.user.id)).limit(1);
    return { shareListeningActivity: saved[0]?.shareListeningActivity ?? false, persisted: Boolean(saved[0]) };
  }),
  updatePrivacySettings: protectedProcedure
    .input(z.object({ shareListeningActivity: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Privacy storage is unavailable." });
      await (db.insert(accountPreferences).values({ userId: ctx.user.id, ...input }) as any).onDuplicateKeyUpdate({ set: input });
      emitSettingsInvalidation(ctx.user.id);
      return { ...input, persisted: true };
    }),
  getNotificationSettings: protectedProcedure.query(() => unavailable("Notification settings")),
  updateNotificationSettings: protectedProcedure.input(z.record(z.string(), z.unknown())).mutation(() => unavailable("Notification settings")),

  getConnectedAccounts: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Connection storage is unavailable." });
    return db.select({
      id: externalAppIntegrations.id,
      platform: externalAppIntegrations.appName,
      isActive: externalAppIntegrations.isConnected,
      connectedAt: externalAppIntegrations.createdAt,
      lastSyncedAt: externalAppIntegrations.updatedAt,
      expiresAt: externalAppIntegrations.expiresAt,
    }).from(externalAppIntegrations).where(and(eq(externalAppIntegrations.userId, ctx.user.id), eq(externalAppIntegrations.isConnected, true)));
  }),

  connectAccount: protectedProcedure.input(z.object({ platform: z.string().trim().min(1).max(100), authCode: z.string().optional() })).mutation(() => unavailable("Provider account connections")),
  disconnectAccount: protectedProcedure.input(z.object({ accountId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Connection storage is unavailable." });
    const found = await db.select({ id: externalAppIntegrations.id }).from(externalAppIntegrations).where(and(eq(externalAppIntegrations.id, input.accountId), eq(externalAppIntegrations.userId, ctx.user.id), eq(externalAppIntegrations.isConnected, true))).limit(1);
    if (!found[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Connected account not found." });
    await db.update(externalAppIntegrations).set({ isConnected: false }).where(eq(externalAppIntegrations.id, found[0].id));
    return { success: true };
  }),
  syncConnectedAccount: protectedProcedure.input(z.object({ accountId: z.number().int().positive() })).mutation(() => unavailable("Provider synchronization")),

  getSessions: protectedProcedure.query(() => ({ sessions: [], message: "Session inventory is not configured." })),
  revokeSession: protectedProcedure.input(z.object({ sessionId: z.string().min(1) })).mutation(() => unavailable("Session revocation")),
  revokeAllOtherSessions: protectedProcedure.mutation(() => unavailable("Session revocation")),
  changeEmail: protectedProcedure.input(z.object({ newEmail: z.string().email(), password: z.string().min(1) })).mutation(() => unavailable("Email changes")),
  changePassword: protectedProcedure.input(z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8) })).mutation(() => unavailable("Password changes")),
  enableTwoFactor: protectedProcedure.mutation(() => unavailable("Two-factor authentication")),
  disableTwoFactor: protectedProcedure.input(z.object({ code: z.string().min(1) })).mutation(() => unavailable("Two-factor authentication")),
  requestDataExport: protectedProcedure.mutation(() => unavailable("Account data export")),
  deleteAccount: protectedProcedure.input(z.object({ password: z.string().min(1), reason: z.string().optional() })).mutation(() => unavailable("Account deletion")),
  cancelAccountDeletion: protectedProcedure.mutation(() => unavailable("Account deletion")),
  getProfileStats: protectedProcedure.query(async ({ ctx }) => {
    const { user } = await getOwnedProfile(ctx.user.id);
    return { points: user.points, subscriptionTier: user.subscriptionTier, subscriptionStatus: user.subscriptionStatus, message: "Detailed profile statistics are not configured." };
  }),
});

export type UserProfileRouter = typeof userProfileRouter;
