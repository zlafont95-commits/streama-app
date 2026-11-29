/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Friendship is explicit and activity sharing is opt-in. Private listening
 * history is never copied into this feed automatically.
 */
import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray, isNotNull, or } from "drizzle-orm";
import { z } from "zod";
import { friendActivities, notifications, userFollows, userFriendships, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

function sendFriendshipInvalidation(...userIds: number[]): void {
  for (const userId of new Set(userIds)) {
    realtimeManager.sendToUser(String(userId), { type: "friendship", action: "updated", data: { source: "friendship" } });
  }
}

async function acceptedFriendIds(userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  const rows = await db.select().from(userFriendships).where(and(eq(userFriendships.status, "accepted"), or(eq(userFriendships.requesterId, userId), eq(userFriendships.recipientId, userId))));
  return { db, ids: rows.map(row => row.requesterId === userId ? row.recipientId : row.requesterId) };
}

export const friendActivityRouter = router({
  searchPeople: protectedProcedure.input(z.object({ query: z.string().trim().min(1).max(80) })).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const all = await db.select({ id: users.id, name: users.name }).from(users).where(isNotNull(users.name)).limit(100);
    const normalized = input.query.toLowerCase();
    return all
      .filter(person => person.id !== ctx.user.id && typeof person.name === "string" && person.name.toLowerCase().includes(normalized))
      .slice(0, 12)
      .map(person => ({ id: person.id, name: person.name as string }));
  }),

  listSuggestedPeople: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [followRows, blockRows, candidates] = await Promise.all([
      db.select({ followingId: userFollows.followingId }).from(userFollows).where(eq(userFollows.followerId, ctx.user.id)),
      db.select({ requesterId: userFriendships.requesterId, recipientId: userFriendships.recipientId }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), or(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, ctx.user.id)))),
      db.select({ id: users.id, name: users.name }).from(users).where(isNotNull(users.name)).orderBy(desc(users.createdAt)).limit(100),
    ]);
    const followingIds = new Set(followRows.map(row => row.followingId));
    const blockedIds = new Set(blockRows.map(row => row.requesterId === ctx.user.id ? row.recipientId : row.requesterId));
    return candidates
      .filter(person => person.id !== ctx.user.id && !followingIds.has(person.id) && !blockedIds.has(person.id) && typeof person.name === "string")
      .slice(0, 6)
      .map(person => ({ id: person.id, name: person.name as string }));
  }),

  sendRequest: protectedProcedure.input(z.object({ recipientId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    if (input.recipientId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot send yourself a friend request" });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [recipient] = await db.select({ id: users.id }).from(users).where(eq(users.id, input.recipientId)).limit(1);
    if (!recipient) throw new TRPCError({ code: "NOT_FOUND", message: "Streama member not found" });
    const [existing] = await db.select().from(userFriendships).where(or(and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.recipientId)), and(eq(userFriendships.requesterId, input.recipientId), eq(userFriendships.recipientId, ctx.user.id)))).limit(1);
    if (existing?.status === "accepted") throw new TRPCError({ code: "CONFLICT", message: "You are already friends" });
    if (existing?.status === "blocked") throw new TRPCError({ code: "FORBIDDEN", message: "This friend request is unavailable" });
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "A friend request already exists" });
    await db.insert(userFriendships).values({ requesterId: ctx.user.id, recipientId: input.recipientId, status: "pending" });
    await db.insert(notifications).values({ userId: input.recipientId, type: "friend_request", title: "New friend request", message: "You have a pending Streama friend request.", actionUrl: "/friend-sync", metadata: JSON.stringify({ source: "friend_request" }) });
    sendFriendshipInvalidation(ctx.user.id, input.recipientId);
    realtimeManager.sendToUser(String(input.recipientId), { type: "notification", action: "created", data: { source: "friend_request" } });
    return { success: true };
  }),

  listIncoming: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    return db.select({ id: userFriendships.id, requesterId: userFriendships.requesterId, requesterName: users.name, createdAt: userFriendships.createdAt }).from(userFriendships).leftJoin(users, eq(userFriendships.requesterId, users.id)).where(and(eq(userFriendships.recipientId, ctx.user.id), eq(userFriendships.status, "pending"))).orderBy(desc(userFriendships.createdAt));
  }),

  respond: protectedProcedure.input(z.object({ requestId: z.number().int().positive(), action: z.enum(["accepted", "declined"]) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [request] = await db.select().from(userFriendships).where(eq(userFriendships.id, input.requestId)).limit(1);
    if (!request || request.recipientId !== ctx.user.id || request.status !== "pending") throw new TRPCError({ code: "FORBIDDEN", message: "This friend request cannot be changed" });
    await db
      .update(userFriendships)
      .set({ status: input.action, respondedAt: new Date() })
      .where(and(eq(userFriendships.id, input.requestId), eq(userFriendships.recipientId, ctx.user.id)));
    await db.insert(notifications).values({ userId: request.requesterId, type: "friend_request", title: input.action === "accepted" ? "Friend request accepted" : "Friend request declined", message: input.action === "accepted" ? "Your pending Streama friend request was accepted." : "Your pending Streama friend request was declined.", actionUrl: "/friend-sync", metadata: JSON.stringify({ source: "friend_request_response", action: input.action }) });
    sendFriendshipInvalidation(request.requesterId, request.recipientId);
    realtimeManager.sendToUser(String(request.requesterId), { type: "notification", action: "created", data: { source: "friend_request_response" } });
    return { success: true };
  }),

  blockUser: protectedProcedure.input(z.object({ userId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    if (input.userId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot block yourself" });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, input.userId)).limit(1);
    if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "Streama member not found" });
    const relationship = or(
      and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
      and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
    );
    const existing = await db.select({ id: userFriendships.id }).from(userFriendships).where(relationship).limit(1);
    if (existing.length) {
      await db.update(userFriendships).set({ status: "blocked", blockedByUserId: ctx.user.id, respondedAt: new Date() }).where(relationship);
    } else {
      await db.insert(userFriendships).values({ requesterId: ctx.user.id, recipientId: input.userId, status: "blocked", blockedByUserId: ctx.user.id, respondedAt: new Date() });
    }
    await db.delete(userFollows).where(or(
      and(eq(userFollows.followerId, ctx.user.id), eq(userFollows.followingId, input.userId)),
      and(eq(userFollows.followerId, input.userId), eq(userFollows.followingId, ctx.user.id)),
    ));
    return { success: true };
  }),

  unblockUser: protectedProcedure.input(z.object({ userId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const relationship = or(
      and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
      and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
    );
    await db.delete(userFriendships).where(and(relationship, eq(userFriendships.status, "blocked"), eq(userFriendships.blockedByUserId, ctx.user.id)));
    return { success: true };
  }),

  listBlocked: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const rows = await db.select().from(userFriendships).where(and(eq(userFriendships.status, "blocked"), eq(userFriendships.blockedByUserId, ctx.user.id)));
    const ids = rows.map(row => row.requesterId === ctx.user.id ? row.recipientId : row.requesterId);
    if (!ids.length) return [];
    const people = await db.select({ id: users.id, name: users.name }).from(users).where(and(inArray(users.id, ids), isNotNull(users.name)));
    return people.map(person => ({ id: person.id, name: person.name as string }));
  }),

  listFriends: protectedProcedure.query(async ({ ctx }) => {
    const { db, ids } = await acceptedFriendIds(ctx.user.id);
    if (!ids.length) return [];
    const people = await db.select({ id: users.id, name: users.name }).from(users).where(and(inArray(users.id, ids), isNotNull(users.name)));
    return people.map(person => ({ id: person.id, name: person.name as string }));
  }),

  followUser: protectedProcedure.input(z.object({ userId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    if (input.userId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot follow yourself" });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [target] = await db.select({ id: users.id }).from(users).where(eq(users.id, input.userId)).limit(1);
    if (!target) throw new TRPCError({ code: "NOT_FOUND", message: "Streama member not found" });
    const relationship = or(
      and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
      and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
    );
    const [block] = await db.select({ id: userFriendships.id }).from(userFriendships).where(and(relationship, eq(userFriendships.status, "blocked"))).limit(1);
    if (block) throw new TRPCError({ code: "FORBIDDEN", message: "This follow action is unavailable" });
    const [existing] = await db.select({ id: userFollows.id }).from(userFollows).where(and(eq(userFollows.followerId, ctx.user.id), eq(userFollows.followingId, input.userId))).limit(1);
    if (existing) throw new TRPCError({ code: "CONFLICT", message: "You already follow this member" });
    await db.insert(userFollows).values({ followerId: ctx.user.id, followingId: input.userId });
    return { success: true };
  }),

  unfollowUser: protectedProcedure.input(z.object({ userId: z.number().int().positive() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    await db.delete(userFollows).where(and(eq(userFollows.followerId, ctx.user.id), eq(userFollows.followingId, input.userId)));
    return { success: true };
  }),

  listFollowing: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const rows = await db.select({ id: userFollows.followingId, name: users.name, followedAt: userFollows.createdAt }).from(userFollows).leftJoin(users, eq(userFollows.followingId, users.id)).where(and(eq(userFollows.followerId, ctx.user.id), isNotNull(users.name))).orderBy(desc(userFollows.createdAt));
    return rows.map(person => ({ id: person.id, name: person.name as string, followedAt: person.followedAt }));
  }),

  shareActivity: protectedProcedure.input(z.object({ activityType: z.enum(["song", "video", "playlist", "session"]), title: z.string().trim().min(1).max(255), detail: z.string().trim().max(500).optional(), shareWithAcceptedFriends: z.literal(true) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    await db.insert(friendActivities).values({ userId: ctx.user.id, activityType: input.activityType, title: input.title, detail: input.detail });
    const { ids } = await acceptedFriendIds(ctx.user.id);
    for (const friendId of ids) realtimeManager.sendToUser(String(friendId), { type: "friend_activity", action: "created", data: { source: "explicit_friend_activity" } });
    return { success: true };
  }),

  listActivity: protectedProcedure.input(z.object({ limit: z.number().int().min(1).max(50).default(20) })).query(async ({ ctx, input }) => {
    const { db, ids } = await acceptedFriendIds(ctx.user.id);
    if (!ids.length) return [];
    return db.select({ id: friendActivities.id, activityType: friendActivities.activityType, title: friendActivities.title, detail: friendActivities.detail, createdAt: friendActivities.createdAt, userId: friendActivities.userId, userName: users.name }).from(friendActivities).leftJoin(users, eq(friendActivities.userId, users.id)).where(inArray(friendActivities.userId, ids)).orderBy(desc(friendActivities.createdAt)).limit(input.limit);
  }),
});
