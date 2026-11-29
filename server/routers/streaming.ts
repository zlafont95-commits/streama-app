/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Streaming group details and playback are available only to a group owner or
 * an explicit member. Public visibility permits discovery and an explicit join;
 * it does not reveal member lists or grant playback control.
 */
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { streamingGroups, groupMembers, userFriendships } from "../../drizzle/schema";
import { eq, and, desc, or } from "drizzle-orm";
import { recordCompanionInteraction } from "../services/companionService";
import { realtimeManager } from "../services/realtimeSubscriptions";

async function requireGroupAccess(userId: number, groupId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  const [group] = await db.select().from(streamingGroups).where(eq(streamingGroups.id, groupId)).limit(1);
  if (!group) throw new TRPCError({ code: "NOT_FOUND", message: "Streaming group not found" });
  if (group.ownerId === userId) return { db, group, role: "owner" as const };
  const [membership] = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))).limit(1);
  if (!membership) throw new TRPCError({ code: "FORBIDDEN", message: "Join this streaming group before accessing its details or playback" });
  return { db, group, role: membership.role };
}

function emitStreamingGroupInvalidation(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, groupId: number, isPublic: boolean, recipientIds?: number[]) {
  void (async () => {
    const recipients = recipientIds ?? (await db.select({ userId: groupMembers.userId }).from(groupMembers).where(eq(groupMembers.groupId, groupId))).map(member => member.userId);
    new Set(recipients).forEach(userId => {
      realtimeManager.sendToUser(String(userId), { type: "streaming_group", action: "updated", data: { source: "streaming_group" } });
    });
    realtimeManager.broadcast(`streaming-group:${groupId}`, { type: "streaming_group", action: "updated", data: { source: "streaming_group" } });
    if (isPublic) realtimeManager.broadcast("streaming-groups", { type: "streaming_group", action: "updated", data: { source: "public_discovery" } });
  })().catch(error => console.error("[Streaming Groups] Failed to emit a realtime invalidation", error));
}

export const streamingRouter = router({
  createGroup: protectedProcedure
    .input(z.object({ name: z.string().trim().min(1).max(200), description: z.string().trim().max(2_000).optional(), isPublic: z.boolean().optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
      const result = await db.insert(streamingGroups).values({ name: input.name, ownerId: ctx.user.id, description: input.description, isPublic: input.isPublic ?? false });
      // mysql2 returns the insert header at runtime; Drizzle exposes it as a raw result type.
      const groupId = Number((result as unknown as { insertId: number }).insertId);
      await db.insert(groupMembers).values({ groupId, userId: ctx.user.id, role: "admin" });
      emitStreamingGroupInvalidation(db, groupId, input.isPublic ?? false);
      return { success: true, groupId, message: "Group created successfully" };
    }),

  getUserGroups: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [owned, joined] = await Promise.all([
      db.select().from(streamingGroups).where(eq(streamingGroups.ownerId, ctx.user.id)).orderBy(desc(streamingGroups.createdAt)),
      db.select({ group: streamingGroups, role: groupMembers.role }).from(groupMembers).innerJoin(streamingGroups, eq(groupMembers.groupId, streamingGroups.id)).where(eq(groupMembers.userId, ctx.user.id)),
    ]);
    const groups = new Map(owned.map(group => [group.id, { ...group, membershipRole: "owner" }]));
    joined.forEach(({ group, role }) => groups.set(group.id, { ...group, membershipRole: group.ownerId === ctx.user.id ? "owner" : role }));
    return [...groups.values()].sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime());
  }),

  listPublicGroups: protectedProcedure.input(z.object({ limit: z.number().min(1).max(50).default(20) })).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    return db.select({ id: streamingGroups.id, name: streamingGroups.name, description: streamingGroups.description, ownerId: streamingGroups.ownerId, createdAt: streamingGroups.createdAt }).from(streamingGroups).where(eq(streamingGroups.isPublic, true)).orderBy(desc(streamingGroups.createdAt)).limit(input.limit);
  }),

  joinPublicGroup: protectedProcedure.input(z.object({ groupId: z.number() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [group] = await db.select().from(streamingGroups).where(eq(streamingGroups.id, input.groupId)).limit(1);
    if (!group || !group.isPublic) throw new TRPCError({ code: "NOT_FOUND", message: "Public streaming group not found" });
    const [existing] = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, input.groupId), eq(groupMembers.userId, ctx.user.id))).limit(1);
    if (!existing && group.ownerId !== ctx.user.id) await db.insert(groupMembers).values({ groupId: input.groupId, userId: ctx.user.id, role: "member" });
    emitStreamingGroupInvalidation(db, input.groupId, true);
    return { success: true, groupId: input.groupId };
  }),

  getGroupDetails: protectedProcedure.input(z.object({ groupId: z.number() })).query(async ({ ctx, input }) => {
    const { db, group, role } = await requireGroupAccess(ctx.user.id, input.groupId);
    const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, input.groupId));
    return { ...group, members, membershipRole: role };
  }),

  addMember: protectedProcedure.input(z.object({ groupId: z.number(), userId: z.number(), role: z.enum(["admin", "member"]).optional() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [group] = await db.select().from(streamingGroups).where(eq(streamingGroups.id, input.groupId)).limit(1);
    if (!group || group.ownerId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Only the group owner can add members" });
    if (input.userId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "The group owner is already a member" });
    const [blocked] = await db.select({ id: userFriendships.id }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), or(
      and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
      and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
    ))).limit(1);
    if (blocked) throw new TRPCError({ code: "FORBIDDEN", message: "This group membership invitation is unavailable" });
    const [existing] = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, input.groupId), eq(groupMembers.userId, input.userId))).limit(1);
    if (!existing && group.ownerId !== input.userId) await db.insert(groupMembers).values({ groupId: input.groupId, userId: input.userId, role: input.role ?? "member" });
    emitStreamingGroupInvalidation(db, input.groupId, group.isPublic);
    return { success: true };
  }),

  updateGroupPlayback: protectedProcedure.input(z.object({ groupId: z.number(), trackId: z.string().min(1).max(255), playbackTime: z.number().min(0), isPlaying: z.boolean() })).mutation(async ({ ctx, input }) => {
    const { db, group } = await requireGroupAccess(ctx.user.id, input.groupId);
    await db.update(streamingGroups).set({ currentTrackId: input.trackId, currentPlaybackTime: input.playbackTime, isPlaying: input.isPlaying, updatedAt: new Date() }).where(eq(streamingGroups.id, input.groupId));
    emitStreamingGroupInvalidation(db, input.groupId, group.isPublic);
    if (input.isPlaying) await recordCompanionInteraction(ctx.user.id, "watch_party", { source: "streaming_group" }).catch(error => console.warn("[Companion] Could not record shared-session progression:", error));
    return { success: true };
  }),

  getGroupPlayback: protectedProcedure.input(z.object({ groupId: z.number() })).query(async ({ ctx, input }) => {
    const { group } = await requireGroupAccess(ctx.user.id, input.groupId);
    return group;
  }),

  leaveGroup: protectedProcedure.input(z.object({ groupId: z.number() })).mutation(async ({ ctx, input }) => {
    const { db, role, group } = await requireGroupAccess(ctx.user.id, input.groupId);
    if (role === "owner") throw new TRPCError({ code: "FORBIDDEN", message: "The group owner must delete the group instead of leaving it" });
    const recipients = (await db.select({ userId: groupMembers.userId }).from(groupMembers).where(eq(groupMembers.groupId, input.groupId))).map(member => member.userId);
    await db.delete(groupMembers).where(and(eq(groupMembers.groupId, input.groupId), eq(groupMembers.userId, ctx.user.id)));
    emitStreamingGroupInvalidation(db, input.groupId, group.isPublic, recipients);
    return { success: true };
  }),

  deleteGroup: protectedProcedure.input(z.object({ groupId: z.number() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [group] = await db.select().from(streamingGroups).where(eq(streamingGroups.id, input.groupId)).limit(1);
    if (!group || group.ownerId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Only the group owner can delete group" });
    const recipients = (await db.select({ userId: groupMembers.userId }).from(groupMembers).where(eq(groupMembers.groupId, input.groupId))).map(member => member.userId);
    await db.delete(groupMembers).where(eq(groupMembers.groupId, input.groupId));
    await db.delete(streamingGroups).where(eq(streamingGroups.id, input.groupId));
    emitStreamingGroupInvalidation(db, input.groupId, group.isPublic, recipients);
    return { success: true };
  }),
});
