/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Streama’s authenticated chat and groupChat routers own persisted messaging.
 * This legacy feature namespace is intentionally unavailable until it can be
 * backed by the same persisted, recipient- and member-scoped data model.
 */
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";

const unavailable = () => ({
  success: false,
  available: false,
  reason: "Legacy social messaging features are not backed by persisted conversations.",
} as const);

export const socialMessagingFeaturesRouter = router({
  sendMessage: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getDirectMessages: protectedProcedure.input(z.unknown()).query(unavailable),
  createGroupChat: protectedProcedure.input(z.unknown()).mutation(unavailable),
  sendGroupMessage: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getGroupMessages: protectedProcedure.input(z.unknown()).query(unavailable),
  getConversations: protectedProcedure.input(z.unknown()).query(unavailable),
  markAsRead: protectedProcedure.input(z.unknown()).mutation(unavailable),
  addReaction: protectedProcedure.input(z.unknown()).mutation(unavailable),
  getTypingIndicators: protectedProcedure.input(z.unknown()).query(unavailable),
});
