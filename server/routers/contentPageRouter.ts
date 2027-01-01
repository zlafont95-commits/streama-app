import { TRPCError } from "@trpc/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { db } from "../db";
import { profilePageInvites, userContentPageItems, users } from "../../drizzle/schema";

export const contentPageRouter = router({
  getPublicUsersDirectory: protectedProcedure.query(async () => {
    const allUsers = await db.select().from(users);
    return allUsers.map((u: any) => ({
      id: u.id,
      name: u.name || u.username || "Streama User",
      avatarUrl: u.avatarUrl || null,
      isOnline: true,
      canSendFriendRequest: true,
      canSendInvite: true,
      canChat: true,
    }));
  }),

  inviteUserToContentPage: protectedProcedure
    .input(
      z.object({
        targetUserId: z.string().min(1),
        canRepostFromOwner: z.boolean().default(true),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const ownerId = String(ctx.user.id);
      if (ownerId === input.targetUserId) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Cannot invite yourself." });
      }

      const existing = await db
        .select()
        .from(profilePageInvites)
        .where(
          and(
            eq(profilePageInvites.ownerUserId, ownerId),
            eq(profilePageInvites.invitedUserId, input.targetUserId)
          )
        );

      if (existing.length === 0) {
        await db.insert(profilePageInvites).values({
          ownerUserId: ownerId,
          invitedUserId: input.targetUserId,
          status: "invited",
          canRepostFromOwner: input.canRepostFromOwner,
        });
      }

      return { invited: true, targetUserId: input.targetUserId };
    }),

  getUserContentPage: protectedProcedure
    .input(z.object({ ownerUserId: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const viewerId = String(ctx.user.id);
      const isOwner = viewerId === input.ownerUserId;

      if (!isOwner) {
        const invite = await db
          .select()
          .from(profilePageInvites)
          .where(
            and(
              eq(profilePageInvites.ownerUserId, input.ownerUserId),
              eq(profilePageInvites.invitedUserId, viewerId)
            )
          );

        if (invite.length === 0 || invite[0].status === "revoked") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "Invite required. You can send a friend request, invite, or chat with this user, but you must be invited to view or purchase their content.",
          });
        }
      }

      const items = await db
        .select()
        .from(userContentPageItems)
        .where(eq(userContentPageItems.pageOwnerId, input.ownerUserId));

      return { ownerUserId: input.ownerUserId, isOwner, items };
    }),

  postToMyContentPage: protectedProcedure
    .input(
      z.object({
        itemType: z.enum(["creation", "music_playlist", "video_playlist", "podcast", "other"]),
        title: z.string().min(1),
        description: z.string().optional(),
        mediaUrl: z.string().optional(),
        priceCents: z.number().int().min(0).default(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const ownerId = String(ctx.user.id);
      const [inserted] = await db
        .insert(userContentPageItems)
        .values({
          pageOwnerId: ownerId,
          originalCreatorId: ownerId,
          itemType: input.itemType,
          title: input.title,
          description: input.description ?? "",
          mediaUrl: input.mediaUrl ?? "",
          priceCents: input.priceCents,
          isRepostedDisplay: false,
        })
        .returning();

      return inserted;
    }),

  displayOtherUserContentOnMyPage: protectedProcedure
    .input(z.object({ sourceItemId: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const viewerId = String(ctx.user.id);
      const [sourceItem] = await db
        .select()
        .from(userContentPageItems)
        .where(eq(userContentPageItems.id, input.sourceItemId));

      if (!sourceItem) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Content item not found." });
      }

      if (sourceItem.originalCreatorId !== viewerId) {
        const invite = await db
          .select()
          .from(profilePageInvites)
          .where(
            and(
              eq(profilePageInvites.ownerUserId, sourceItem.originalCreatorId),
              eq(profilePageInvites.invitedUserId, viewerId)
            )
          );

        if (invite.length === 0 || !invite[0].canRepostFromOwner) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "You must be invited to this creator's content page before displaying their content.",
          });
        }
      }

      const [reposted] = await db
        .insert(userContentPageItems)
        .values({
          pageOwnerId: viewerId,
          originalCreatorId: sourceItem.originalCreatorId,
          itemType: sourceItem.itemType,
          title: sourceItem.title,
          description: sourceItem.description,
          mediaUrl: sourceItem.mediaUrl,
          priceCents: sourceItem.priceCents,
          isRepostedDisplay: true,
        })
        .returning();

      return reposted;
    }),
});
