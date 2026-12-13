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
import { protectedProcedure, router } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { getDb } from "../db";
import { chatMessages, notifications, userFriendships, users } from "../../drizzle/schema";
import { eq, and, or, desc } from "drizzle-orm";
import { realtimeManager } from "../services/realtimeSubscriptions";

function sendChatInvalidation(...userIds: number[]): void {
  for (const userId of new Set(userIds)) {
    realtimeManager.sendToUser(String(userId), { type: "chat:message", action: "updated", data: { source: "direct_message" } });
  }
}

async function assertDirectInteractionAllowed(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, actorId: number, otherUserId: number) {
  if (actorId === otherUserId) throw new TRPCError({ code: "BAD_REQUEST", message: "You cannot message yourself" });
  const [blocked] = await db
    .select({ id: userFriendships.id })
    .from(userFriendships)
    .where(and(eq(userFriendships.status, "blocked"), or(
      and(eq(userFriendships.requesterId, actorId), eq(userFriendships.recipientId, otherUserId)),
      and(eq(userFriendships.requesterId, otherUserId), eq(userFriendships.recipientId, actorId)),
    )))
    .limit(1);
  if (blocked) throw new TRPCError({ code: "FORBIDDEN", message: "Direct interaction is unavailable for this account" });
}

/**
 * Chat Router
 * Real-time messaging between users
 */
export const chatRouter = router({
  /**
   * Send a message
   */
  send: protectedProcedure
    .input(z.object({
      recipientId: z.number(),
      message: z.string().min(1).max(5000),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await assertDirectInteractionAllowed(db, ctx.user.id, input.recipientId);

      const [result] = await db.insert(chatMessages).values({
        senderId: ctx.user.id,
        recipientId: input.recipientId,
        message: input.message,
        isRead: false,
        createdAt: new Date(),
      });

      const messageId = Number((result as { insertId?: number }).insertId);
      await db.insert(notifications).values({
        userId: input.recipientId,
        type: "message",
        title: "New direct message",
        message: "You have a new Streama message.",
        actionUrl: `/messages?userId=${ctx.user.id}`,
        metadata: JSON.stringify({ source: "direct_message", senderId: ctx.user.id, messageId }),
      });
      sendChatInvalidation(ctx.user.id, input.recipientId);
      realtimeManager.sendToUser(String(input.recipientId), { type: "notification", action: "created", data: { source: "direct_message" } });

      return { success: true, message: "Message sent", messageId };
    }),

  /**
   * Send an ephemeral typing signal to a conversation participant. This is not
   * persisted and deliberately contains no draft content.
   */
  typing: protectedProcedure
    .input(z.object({ recipientId: z.number(), isTyping: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await assertDirectInteractionAllowed(db, ctx.user.id, input.recipientId);
      realtimeManager.sendToUser(String(input.recipientId), {
        type: "chat:typing",
        senderUserId: ctx.user.id,
        isTyping: input.isTyping,
      });
      return { success: true };
    }),

  /**
   * Get conversation with a specific user
   */
  getConversation: protectedProcedure
    .input(z.object({
      userId: z.number(),
      limit: z.number().min(1).max(100).optional().default(50),
      offset: z.number().min(0).optional().default(0),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await assertDirectInteractionAllowed(db, ctx.user.id, input.userId);

      const messages = await db
        .select()
        .from(chatMessages)
        .where(
          or(
            and(
              eq(chatMessages.senderId, ctx.user.id),
              eq(chatMessages.recipientId, input.userId)
            ),
            and(
              eq(chatMessages.senderId, input.userId),
              eq(chatMessages.recipientId, ctx.user.id)
            )
          )
        )
        .orderBy(desc(chatMessages.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return { messages: messages.reverse() }; // Reverse to show oldest first
    }),

  /**
   * Get all conversations (list of users you've chatted with)
   */
  getConversations: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Get all messages involving the current user
      const messages = await db
        .select()
        .from(chatMessages)
        .where(
          or(
            eq(chatMessages.senderId, ctx.user.id),
            eq(chatMessages.recipientId, ctx.user.id)
          )
        )
        .orderBy(desc(chatMessages.createdAt));

      // Get unique user IDs
      const userIds = new Set<number>();
      messages.forEach(msg => {
        if (msg.senderId !== ctx.user.id) userIds.add(msg.senderId);
        if (msg.recipientId !== ctx.user.id) userIds.add(msg.recipientId);
      });

      if (userIds.size === 0) {
        return { conversations: [] };
      }

      // Get user details
      const conversationUsers = await db
        .select()
        .from(users)
        .where(
          or(...Array.from(userIds).map(id => eq(users.id, id)))
        );

      // Build conversation list with last message
      const conversations = conversationUsers.map(user => {
        const userMessages = messages.filter(
          msg => msg.senderId === user.id || msg.recipientId === user.id
        );
        const lastMessage = userMessages[0];
        const unreadCount = userMessages.filter(
          msg => msg.recipientId === ctx.user.id && !msg.isRead
        ).length;

        return {
          user,
          lastMessage,
          unreadCount,
        };
      });

      // Sort by last message time
      conversations.sort((a, b) => {
        const aTime = a.lastMessage?.createdAt?.getTime() || 0;
        const bTime = b.lastMessage?.createdAt?.getTime() || 0;
        return bTime - aTime;
      });

      return { conversations };
    }),

  /**
   * Mark messages as read
   */
  markAsRead: protectedProcedure
    .input(z.object({
      senderId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      await assertDirectInteractionAllowed(db, ctx.user.id, input.senderId);

      await db
        .update(chatMessages)
        .set({ isRead: true })
        .where(
          and(
            eq(chatMessages.senderId, input.senderId),
            eq(chatMessages.recipientId, ctx.user.id),
            eq(chatMessages.isRead, false)
          )
        );

      realtimeManager.sendToUser(String(input.senderId), { type: "chat:read", readerUserId: ctx.user.id });

      return { success: true };
    }),

  /**
   * Get unread message count
   */
  getUnreadCount: protectedProcedure
    .query(async ({ ctx }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const unread = await db
        .select({ count: chatMessages.id })
        .from(chatMessages)
        .where(
          and(
            eq(chatMessages.recipientId, ctx.user.id),
            eq(chatMessages.isRead, false)
          )
        );

      return { count: unread.length };
    }),

  /**
   * Delete a message
   */
  deleteMessage: protectedProcedure
    .input(z.object({
      messageId: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      // Only allow deleting own messages
      await db
        .delete(chatMessages)
        .where(
          and(
            eq(chatMessages.id, input.messageId),
            eq(chatMessages.senderId, ctx.user.id)
          )
        );

      return { success: true, message: "Message deleted" };
    }),

  /**
   * Search messages
   */
  search: protectedProcedure
    .input(z.object({
      query: z.string().min(1),
      userId: z.number().optional(),
      limit: z.number().min(1).max(50).optional().default(20),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      let messages = await db
        .select()
        .from(chatMessages)
        .where(
          or(
            eq(chatMessages.senderId, ctx.user.id),
            eq(chatMessages.recipientId, ctx.user.id)
          )
        )
        .limit(input.limit * 3); // Get more to filter

      // Filter by user if specified
      if (input.userId) {
        await assertDirectInteractionAllowed(db, ctx.user.id, input.userId);
        messages = messages.filter(
          msg => msg.senderId === input.userId || msg.recipientId === input.userId
        );
      }

      // Filter by query
      const filtered = messages.filter(msg =>
        msg.message.toLowerCase().includes(input.query.toLowerCase())
      );

      return { messages: filtered.slice(0, input.limit) };
    }),
});

export type ChatRouter = typeof chatRouter;
