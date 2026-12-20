/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Database-backed group conversations. Membership is explicit: users become
 * members only when they create a group or accept a direct Streama invite.
 */
import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { crossPlatformGroupMembers, crossPlatformGroups, groupChatMessages, groupInvites, notifications, userFriendships, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

const groupIdSchema = z.object({ groupId: z.number().int().positive() });

async function requireGroupAccess(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, userId: number, groupId: number) {
  const [group] = await db.select().from(crossPlatformGroups).where(eq(crossPlatformGroups.id, groupId)).limit(1);
  if (!group || !group.isActive) throw new TRPCError({ code: "NOT_FOUND", message: "Group not found." });
  if (group.createdBy === userId) return { group, role: "owner" as const };
  const [membership] = await db.select().from(crossPlatformGroupMembers).where(and(eq(crossPlatformGroupMembers.groupId, groupId), eq(crossPlatformGroupMembers.userId, userId))).limit(1);
  if (!membership) throw new TRPCError({ code: "FORBIDDEN", message: "Accept an invite before accessing this group." });
  return { group, role: membership.role };
}

function parsePlatforms(value: string | null) {
  if (!value) return [] as string[];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [] as string[];
  }
}

export const groupChatRouter = router({
  listGroups: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const [owned, memberships] = await Promise.all([
      db.select().from(crossPlatformGroups).where(and(eq(crossPlatformGroups.createdBy, ctx.user.id), eq(crossPlatformGroups.isActive, true))),
      db.select().from(crossPlatformGroupMembers).where(eq(crossPlatformGroupMembers.userId, ctx.user.id)),
    ]);
    const membershipGroupIds = memberships.map(row => row.groupId);
    const joined = membershipGroupIds.length ? await db.select().from(crossPlatformGroups).where(inArray(crossPlatformGroups.id, membershipGroupIds)) : [];
    const roleByGroup = new Map(memberships.map(row => [row.groupId, row.role]));
    const groupsById = new Map([...owned, ...joined].filter(group => group.isActive).map(group => [group.id, group]));
    return [...groupsById.values()].sort((a, b) => Number(b.createdAt ?? 0) - Number(a.createdAt ?? 0)).map(group => ({
      id: group.id,
      name: group.groupName,
      description: group.groupDescription,
      platforms: parsePlatforms(group.platforms),
      role: group.createdBy === ctx.user.id ? "owner" : roleByGroup.get(group.id) ?? "member",
      createdAt: group.createdAt,
    }));
  }),

  createGroup: protectedProcedure.input(z.object({ name: z.string().trim().min(3).max(80), description: z.string().trim().max(500).optional(), platforms: z.array(z.string().trim().min(1).max(40)).max(8).default([]) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const [result] = await db.insert(crossPlatformGroups).values({ groupName: input.name, groupDescription: input.description || null, createdBy: ctx.user.id, platforms: JSON.stringify(input.platforms), isActive: true });
    const groupId = Number((result as any).insertId);
    await db.insert(crossPlatformGroupMembers).values({ groupId, userId: ctx.user.id, role: "owner" });
    return { id: groupId, name: input.name, description: input.description || null, platforms: input.platforms, role: "owner" as const };
  }),

  listMessages: protectedProcedure.input(groupIdSchema).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    await requireGroupAccess(db, ctx.user.id, input.groupId);
    const rows = await db.select({ id: groupChatMessages.id, senderUserId: groupChatMessages.senderUserId, senderName: users.name, content: groupChatMessages.messageContent, createdAt: groupChatMessages.createdAt }).from(groupChatMessages).leftJoin(users, eq(users.id, groupChatMessages.senderUserId)).where(eq(groupChatMessages.groupId, input.groupId)).orderBy(desc(groupChatMessages.createdAt)).limit(100);
    return rows.reverse();
  }),

  sendMessage: protectedProcedure.input(groupIdSchema.extend({ content: z.string().trim().min(1).max(2_000) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    await requireGroupAccess(db, ctx.user.id, input.groupId);
    const [result] = await db.insert(groupChatMessages).values({ groupId: input.groupId, senderUserId: ctx.user.id, messageContent: input.content, platformSource: "streama" });
    realtimeManager.broadcast(`group:${input.groupId}`, { type: "chat:message", message: { groupId: input.groupId } });
    return { id: Number((result as any).insertId), groupId: input.groupId, senderUserId: ctx.user.id, senderName: ctx.user.name ?? "Name unavailable", content: input.content, createdAt: new Date() };
  }),

  inviteMember: protectedProcedure.input(groupIdSchema.extend({ userId: z.number().int().positive(), message: z.string().trim().max(280).optional() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const { role } = await requireGroupAccess(db, ctx.user.id, input.groupId);
    if (role !== "owner") throw new TRPCError({ code: "FORBIDDEN", message: "Only the group owner can invite members." });
    if (input.userId === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST", message: "You already belong to this group." });
    const [recipient] = await db.select({ id: users.id }).from(users).where(eq(users.id, input.userId)).limit(1);
    if (!recipient) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
    const [blocked] = await db.select({ id: userFriendships.id }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), or(
      and(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, input.userId)),
      and(eq(userFriendships.requesterId, input.userId), eq(userFriendships.recipientId, ctx.user.id)),
    ))).limit(1);
    if (blocked) throw new TRPCError({ code: "FORBIDDEN", message: "This group invitation is unavailable." });
    const [result] = await db.insert(groupInvites).values({ groupId: input.groupId, fromUserId: ctx.user.id, toUserIdentifier: String(input.userId), targetPlatforms: JSON.stringify(["streama"]), inviteMessage: input.message || null, status: "pending" });
    const inviteId = Number((result as any).insertId);
    await db.insert(notifications).values({ userId: input.userId, type: "group_invite", title: "New group invitation", message: "You have a pending Streama group invitation.", actionUrl: "/group-chat", metadata: JSON.stringify({ groupInviteId: inviteId, groupId: input.groupId }) });
    realtimeManager.sendToUser(String(input.userId), { type: "notification", action: "created", data: { source: "group_invite" } });
    return { id: inviteId, status: "pending" as const };
  }),

  listInvites: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const invites = await db.select().from(groupInvites).where(and(eq(groupInvites.toUserIdentifier, String(ctx.user.id)), eq(groupInvites.status, "pending"))).orderBy(desc(groupInvites.createdAt));
    const groupIds = invites.map(invite => invite.groupId);
    const groups = groupIds.length ? await db.select().from(crossPlatformGroups).where(inArray(crossPlatformGroups.id, groupIds)) : [];
    const groupById = new Map(groups.map(group => [group.id, group]));
    return invites.flatMap(invite => {
      const group = groupById.get(invite.groupId);
      return group?.isActive ? [{ id: invite.id, groupId: invite.groupId, groupName: group.groupName, message: invite.inviteMessage, createdAt: invite.createdAt }] : [];
    });
  }),

  respondToInvite: protectedProcedure.input(z.object({ inviteId: z.number().int().positive(), accept: z.boolean() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const [invite] = await db.select().from(groupInvites).where(eq(groupInvites.id, input.inviteId)).limit(1);
    if (!invite || invite.toUserIdentifier !== String(ctx.user.id) || invite.status !== "pending") throw new TRPCError({ code: "NOT_FOUND", message: "Pending invite not found." });
    if (input.accept) await (db.insert(crossPlatformGroupMembers).values({ groupId: invite.groupId, userId: ctx.user.id, role: "member" }) as any).onDuplicateKeyUpdate({ set: { role: "member" } });
    await db.update(groupInvites).set({ status: input.accept ? "accepted" : "declined", acceptedAt: input.accept ? new Date() : null }).where(eq(groupInvites.id, invite.id));
    return { accepted: input.accept, groupId: invite.groupId };
  }),
});
