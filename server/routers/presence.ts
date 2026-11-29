/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { TRPCError } from "@trpc/server";
import { and, eq, inArray, or } from "drizzle-orm";
import { z } from "zod";
import { userFriendships, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

const PRESENCE_FRESHNESS_MS = 5 * 60 * 1000;

function broadcastPresenceInvalidation(): void {
  realtimeManager.broadcast("presence", { type: "presence", action: "updated", data: { source: "consented_presence" } });
}

async function acceptedFriendIds(userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
  const relationships = await db.select({ requesterId: userFriendships.requesterId, recipientId: userFriendships.recipientId }).from(userFriendships).where(and(eq(userFriendships.status, "accepted"), or(eq(userFriendships.requesterId, userId), eq(userFriendships.recipientId, userId))));
  return { db, ids: relationships.map(row => row.requesterId === userId ? row.recipientId : row.requesterId) };
}

export const presenceRouter = router({
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const [account] = await db.select({ visibility: users.presenceVisibility }).from(users).where(eq(users.id, ctx.user.id)).limit(1);
    if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "Account not found." });
    return { visibility: account.visibility, freshnessWindowMs: PRESENCE_FRESHNESS_MS };
  }),

  setVisibility: protectedProcedure.input(z.object({ visibility: z.enum(["hidden", "friends"]) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    await db.update(users).set({ presenceVisibility: input.visibility, lastPresenceAt: null }).where(eq(users.id, ctx.user.id));
    broadcastPresenceInvalidation();
    return { visibility: input.visibility } as const;
  }),

  heartbeat: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const [account] = await db.select({ visibility: users.presenceVisibility }).from(users).where(eq(users.id, ctx.user.id)).limit(1);
    if (!account) throw new TRPCError({ code: "NOT_FOUND", message: "Account not found." });
    if (account.visibility !== "friends") return { recorded: false } as const;
    await db.update(users).set({ lastPresenceAt: new Date() }).where(and(eq(users.id, ctx.user.id), eq(users.presenceVisibility, "friends")));
    broadcastPresenceInvalidation();
    return { recorded: true } as const;
  }),

  listVisibleFriends: protectedProcedure.query(async ({ ctx }) => {
    const { db, ids } = await acceptedFriendIds(ctx.user.id);
    if (!ids.length) return [];
    const cutoff = new Date(Date.now() - PRESENCE_FRESHNESS_MS);
    const people = await db.select({ id: users.id, name: users.name, avatarUrl: users.avatarUrl, lastPresenceAt: users.lastPresenceAt }).from(users).where(and(inArray(users.id, ids), eq(users.presenceVisibility, "friends")));
    return people.filter(person => person.lastPresenceAt !== null && person.lastPresenceAt >= cutoff).map(person => ({ id: person.id, name: person.name, avatarUrl: person.avatarUrl }));
  }),
});

export type PresenceRouter = typeof presenceRouter;
