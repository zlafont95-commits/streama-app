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

import { and, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { pointsTransactions, users, videoInvites } from "../../drizzle/schema";
import { router, protectedProcedure, adminProcedure } from "../_core/trpc";
import { 
  updateActiveUserStatus,
  setUserOffline,
  createChatMessage,
  getChatHistory,
  markMessagesAsRead,
  getVideoInvitesByRecipient,
  getVideoInviteBySender,
  updateVideoInviteStatus,
  getVideoInvitePricing,
  createVideoInvitePricing,
  getUserById,
	getDb
} from "../db";
import { realtimeManager } from "../services/realtimeSubscriptions";

export const usersRouter = router({
  // Active Users Management
  getActiveUsers: protectedProcedure.query(async () => {
    return {
      available: false,
      users: [],
      message: "Account presence is unavailable until Streama implements user-controlled visibility settings.",
    };
  }),

  setUserOnline: protectedProcedure.mutation(async ({ ctx }) => {
    await updateActiveUserStatus(ctx.user.id, "online");
    return { success: true };
  }),

  setUserAway: protectedProcedure.mutation(async ({ ctx }) => {
    await updateActiveUserStatus(ctx.user.id, "away");
    return { success: true };
  }),

  setUserOffline: protectedProcedure.mutation(async ({ ctx }) => {
    await setUserOffline(ctx.user.id);
    return { success: true };
  }),

  // Chat Messages
  sendChatMessage: protectedProcedure
    .input(
      z.object({
        recipientId: z.number(),
        message: z.string().min(1).max(1000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const result = await createChatMessage({
        senderId: ctx.user.id,
        recipientId: input.recipientId,
        message: input.message,
        isRead: false,
      });
      return { success: true, result };
    }),

  getChatHistory: protectedProcedure
    .input(
      z.object({
        userId: z.number(),
      })
    )
    .query(async ({ input, ctx }) => {
      const messages = await getChatHistory(ctx.user.id, input.userId);
      // Mark messages as read
      await markMessagesAsRead(input.userId, ctx.user.id);
      return messages;
    }),

  // Video Invite Pricing
  getVideoInvitePricing: protectedProcedure.query(async () => {
    return await getVideoInvitePricing();
  }),

  // Video Invites
  sendVideoInvite: protectedProcedure
    .input(
      z.object({
        recipientId: z.number(),
        durationMinutes: z.number().min(5).max(120),
        paymentMethod: z.enum(["card", "points"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (input.recipientId === ctx.user.id) {
        throw new Error("You cannot send a video invite to yourself");
      }

      const recipient = await getUserById(input.recipientId);
      if (!recipient) {
        throw new Error("Invite recipient not found");
      }

      // Get pricing for duration
      const pricing = await getVideoInvitePricing();
      const pricingOption = pricing.find(p => p.durationMinutes === input.durationMinutes);
      
      if (!pricingOption) {
        throw new Error("Invalid duration selected");
      }

      // Handle payment based on method
      if (input.paymentMethod === "points") {
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24); // Expires in 24 hours

	        const result = await db.transaction(async tx => {
          // The conditional debit prevents concurrent requests from overspending
          // a persisted account balance before the invite is created.
          const debit = await tx
            .update(users)
            .set({ points: sql`${users.points} - ${pricingOption.pointsCost}` })
            .where(and(eq(users.id, ctx.user.id), gte(users.points, pricingOption.pointsCost)));
          if (!(debit as any)[0]?.affectedRows) throw new Error("Insufficient points for this video invite");

          await tx.insert(pointsTransactions).values({
            userId: ctx.user.id,
            amount: -pricingOption.pointsCost,
            type: "spent",
            source: "video_invite",
            description: `Video invite for ${input.durationMinutes} minutes`,
          });

          const invite = await tx.insert(videoInvites).values({
            senderId: ctx.user.id,
            recipientId: input.recipientId,
            status: "pending",
            paymentMethod: "points",
            pointsSpent: pricingOption.pointsCost,
            cost: pricingOption.priceUSD,
            expiresAt,
          });
	          return { id: (invite as any)[0]?.insertId };
	        });
	        realtimeManager.sendToUser(String(ctx.user.id), { type: "points", action: "changed", data: { source: "verified_video_invite" } });

	        return { 
          success: true, 
          message: `Video invite sent! ${pricingOption.pointsCost} points deducted.`,
          result 
        };
      }

      throw new Error("Card video-invite checkout is not enabled. Use points until a verified provider checkout is configured.");
    }),

  getReceivedVideoInvites: protectedProcedure.query(async ({ ctx }) => {
    return await getVideoInvitesByRecipient(ctx.user.id);
  }),

  getSentVideoInvites: protectedProcedure.query(async ({ ctx }) => {
    return await getVideoInviteBySender(ctx.user.id);
  }),

  respondToVideoInvite: protectedProcedure
    .input(
      z.object({
        inviteId: z.number(),
        response: z.enum(["accepted", "declined"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const received = await getVideoInvitesByRecipient(ctx.user.id);
      const invite = received.find(item => item.id === input.inviteId);
      if (!invite) {
        throw new Error("Video invite not found or not addressed to you");
      }
      if (invite.status !== "pending") {
        throw new Error("This video invite has already been answered");
      }
      if (invite.expiresAt && new Date(invite.expiresAt).getTime() <= Date.now()) {
        throw new Error("This video invite has expired");
      }
      await updateVideoInviteStatus(input.inviteId, input.response);
      return { success: true, message: `Video invite ${input.response}` };
    }),

  // Admin: Create video invite pricing
  createVideoInvitePricing: adminProcedure
    .input(
      z.object({
        durationMinutes: z.number().min(5).max(120),
        priceUSD: z.number().min(0),
        pointsCost: z.number().min(0),
        description: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      await createVideoInvitePricing({
        durationMinutes: input.durationMinutes,
        priceUSD: input.priceUSD,
        pointsCost: input.pointsCost,
        description: input.description,
        isActive: true,
      });

      return { success: true, message: "Pricing tier created" };
  }),
});
