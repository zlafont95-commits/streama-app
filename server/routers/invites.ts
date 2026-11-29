import { TRPCError } from "@trpc/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { z } from "zod";
import { crossPlatformGroupMembers, crossPlatformGroups, groupInvites, videoInvites } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";

const responseInput = z.object({
  inviteType: z.enum(["group", "video"]),
  inviteId: z.number().int().positive(),
  response: z.enum(["accepted", "declined"]),
});

/**
 * Compatibility surface for Streama-owned invitations only. It aggregates the
 * existing consented group and paid video-invite workflows; it does not claim
 * delivery through unconfigured external platforms.
 */
export const invitesRouter = router({
  listReceived: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

    const now = new Date();
    const [pendingGroups, pendingVideo] = await Promise.all([
      db.select().from(groupInvites)
        .where(and(eq(groupInvites.toUserIdentifier, String(ctx.user.id)), eq(groupInvites.status, "pending")))
        .orderBy(desc(groupInvites.createdAt)),
      db.select().from(videoInvites)
        .where(and(eq(videoInvites.recipientId, ctx.user.id), eq(videoInvites.status, "pending")))
        .orderBy(desc(videoInvites.createdAt)),
    ]);

    const groupIds = pendingGroups.map(invite => invite.groupId);
    const groups = groupIds.length
      ? await db.select().from(crossPlatformGroups).where(inArray(crossPlatformGroups.id, groupIds))
      : [];
    const groupsById = new Map(groups.map(group => [group.id, group]));

    const groupItems = pendingGroups.flatMap(invite => {
      const group = groupsById.get(invite.groupId);
      if (!group?.isActive) return [];
      return [{
        id: invite.id,
        inviteType: "group" as const,
        title: group.groupName,
        detail: invite.inviteMessage ?? "You have been invited to a Streama group.",
        createdAt: invite.createdAt,
        expiresAt: invite.expiresAt,
      }];
    });

    const videoItems = pendingVideo
      .filter(invite => invite.expiresAt > now)
      .map(invite => ({
        id: invite.id,
        inviteType: "video" as const,
        title: "Video call invitation",
        detail: "Accept to continue to Streama’s protected video-call workflow.",
        createdAt: invite.createdAt,
        expiresAt: invite.expiresAt,
      }));

    return [...groupItems, ...videoItems].sort((left, right) => Number(right.createdAt) - Number(left.createdAt));
  }),

  respond: protectedProcedure.input(responseInput).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

    if (input.inviteType === "group") {
      const [invite] = await db.select().from(groupInvites).where(eq(groupInvites.id, input.inviteId)).limit(1);
      if (!invite || invite.toUserIdentifier !== String(ctx.user.id) || invite.status !== "pending") {
        throw new TRPCError({ code: "NOT_FOUND", message: "Pending group invitation not found." });
      }
      const [group] = await db.select().from(crossPlatformGroups).where(eq(crossPlatformGroups.id, invite.groupId)).limit(1);
      if (!group?.isActive) throw new TRPCError({ code: "NOT_FOUND", message: "This group is no longer available." });
      if (input.response === "accepted") {
        await db.insert(crossPlatformGroupMembers).values({ groupId: invite.groupId, userId: ctx.user.id, role: "member" })
          .onDuplicateKeyUpdate({ set: { role: "member" } });
      }
      await db.update(groupInvites).set({
        status: input.response,
        acceptedAt: input.response === "accepted" ? new Date() : null,
      }).where(eq(groupInvites.id, invite.id));
      return { accepted: input.response === "accepted", inviteType: "group" as const, groupId: invite.groupId };
    }

    const [invite] = await db.select().from(videoInvites).where(eq(videoInvites.id, input.inviteId)).limit(1);
    if (!invite || invite.recipientId !== ctx.user.id || invite.status !== "pending" || invite.expiresAt <= new Date()) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Pending video invitation not found." });
    }
    await db.update(videoInvites).set({ status: input.response }).where(eq(videoInvites.id, invite.id));
    return { accepted: input.response === "accepted", inviteType: "video" as const };
  }),
});
