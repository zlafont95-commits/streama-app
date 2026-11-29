/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { TRPCError } from "@trpc/server";
import { and, desc, eq, ne, or } from "drizzle-orm";
import { z } from "zod";
import { users, watchParties, watchPartyMembers } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

const partyIdInput = z.object({ partyId: z.number().int().positive() });

async function membershipFor(partyId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  const [membership] = await db.select().from(watchPartyMembers).where(and(eq(watchPartyMembers.partyId, partyId), eq(watchPartyMembers.userId, userId))).limit(1);
  return { db, membership };
}

type PartyAudience = { partyId: number; isPublic: boolean; userIds: number[] };

async function getPartyAudience(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, partyId: number): Promise<PartyAudience> {
  const [party] = await db.select({ id: watchParties.id, isPublic: watchParties.isPublic }).from(watchParties).where(eq(watchParties.id, partyId)).limit(1);
  if (!party) throw new TRPCError({ code: "NOT_FOUND", message: "Watch Party not found" });
  const members = await db.select({ userId: watchPartyMembers.userId }).from(watchPartyMembers).where(eq(watchPartyMembers.partyId, partyId));
  return { partyId, isPublic: party.isPublic, userIds: members.map(member => member.userId) };
}

function emitPartyInvalidation(audience: PartyAudience, action: "created" | "joined" | "playback_updated" | "left" | "ended") {
  audience.userIds.forEach(userId => {
    realtimeManager.sendToUser(String(userId), { type: "watch_party", action, data: { source: "watch_party" } });
  });
  realtimeManager.broadcast(`watch-party:${audience.partyId}`, { type: "watch_party", action, data: { source: "watch_party" } });
  if (audience.isPublic) realtimeManager.broadcast("watch-parties", { type: "watch_party", action, data: { source: "watch_party" } });
}

export const watchPartyRouter = router({
  listMine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    return db.select({
      id: watchParties.id,
      title: watchParties.title,
      contentType: watchParties.contentType,
      contentId: watchParties.contentId,
      contentTitle: watchParties.contentTitle,
      contentThumbnail: watchParties.contentThumbnail,
      isPublic: watchParties.isPublic,
      isPlaying: watchParties.isPlaying,
      positionSeconds: watchParties.positionSeconds,
      hostId: watchParties.hostId,
      updatedAt: watchParties.updatedAt,
      role: watchPartyMembers.role,
    }).from(watchParties).leftJoin(watchPartyMembers, and(eq(watchParties.id, watchPartyMembers.partyId), eq(watchPartyMembers.userId, ctx.user.id))).where(or(eq(watchParties.hostId, ctx.user.id), eq(watchPartyMembers.userId, ctx.user.id))).orderBy(desc(watchParties.updatedAt));
  }),

  listPublic: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    return db.select({
      id: watchParties.id,
      title: watchParties.title,
      contentType: watchParties.contentType,
      contentTitle: watchParties.contentTitle,
      isPlaying: watchParties.isPlaying,
      positionSeconds: watchParties.positionSeconds,
      updatedAt: watchParties.updatedAt,
      hostName: users.name,
    }).from(watchParties).leftJoin(users, eq(watchParties.hostId, users.id)).where(and(eq(watchParties.isPublic, true), ne(watchParties.hostId, ctx.user.id))).orderBy(desc(watchParties.updatedAt)).limit(30);
  }),

  create: protectedProcedure.input(z.object({
    title: z.string().trim().min(3).max(160),
    contentType: z.enum(["video", "stream"]),
    contentId: z.string().trim().min(1).max(255),
    contentTitle: z.string().trim().min(1).max(255),
    contentThumbnail: z.string().url().max(500).optional(),
    isPublic: z.boolean().default(true),
  })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const result = await db.insert(watchParties).values({ hostId: ctx.user.id, ...input });
    const partyId = Number((result as { insertId?: number | bigint }).insertId);
    if (!Number.isInteger(partyId) || partyId <= 0) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Could not create Watch Party" });
    await db.insert(watchPartyMembers).values({ partyId, userId: ctx.user.id, role: "host" });
    emitPartyInvalidation({ partyId, isPublic: input.isPublic, userIds: [ctx.user.id] }, "created");
    return { partyId };
  }),

  join: protectedProcedure.input(partyIdInput).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [party] = await db.select().from(watchParties).where(eq(watchParties.id, input.partyId)).limit(1);
    if (!party) throw new TRPCError({ code: "NOT_FOUND", message: "Watch Party not found" });
    if (!party.isPublic && party.hostId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "This Watch Party requires an invitation" });
    const { membership } = await membershipFor(input.partyId, ctx.user.id);
    if (!membership) {
      await db.insert(watchPartyMembers).values({ partyId: input.partyId, userId: ctx.user.id, role: party.hostId === ctx.user.id ? "host" : "participant" });
      emitPartyInvalidation(await getPartyAudience(db, input.partyId), "joined");
    }
    return { success: true };
  }),

  getRoom: protectedProcedure.input(partyIdInput).query(async ({ ctx, input }) => {
    const { db, membership } = await membershipFor(input.partyId, ctx.user.id);
    if (!membership) throw new TRPCError({ code: "FORBIDDEN", message: "Join this Watch Party before accessing its room" });
    const [party] = await db.select().from(watchParties).where(eq(watchParties.id, input.partyId)).limit(1);
    if (!party) throw new TRPCError({ code: "NOT_FOUND", message: "Watch Party not found" });
    const members = await db.select({ userId: watchPartyMembers.userId, role: watchPartyMembers.role, name: users.name }).from(watchPartyMembers).leftJoin(users, eq(watchPartyMembers.userId, users.id)).where(eq(watchPartyMembers.partyId, input.partyId));
    return { party, membership, members };
  }),

  updatePlayback: protectedProcedure.input(partyIdInput.extend({ isPlaying: z.boolean(), positionSeconds: z.number().int().min(0).max(86_400) })).mutation(async ({ ctx, input }) => {
    const { db, membership } = await membershipFor(input.partyId, ctx.user.id);
    if (!membership || membership.role !== "host") throw new TRPCError({ code: "FORBIDDEN", message: "Only the Watch Party host can synchronize playback" });
    await db.update(watchParties).set({ isPlaying: input.isPlaying, positionSeconds: input.positionSeconds }).where(eq(watchParties.id, input.partyId));
    emitPartyInvalidation(await getPartyAudience(db, input.partyId), "playback_updated");
    return { success: true };
  }),

  leave: protectedProcedure.input(partyIdInput).mutation(async ({ ctx, input }) => {
    const { db, membership } = await membershipFor(input.partyId, ctx.user.id);
    if (!membership) throw new TRPCError({ code: "NOT_FOUND", message: "You are not in this Watch Party" });
    if (membership.role === "host") throw new TRPCError({ code: "BAD_REQUEST", message: "Hosts must end a Watch Party instead of leaving it" });
    const audience = await getPartyAudience(db, input.partyId);
    await db.delete(watchPartyMembers).where(and(eq(watchPartyMembers.partyId, input.partyId), eq(watchPartyMembers.userId, ctx.user.id)));
    emitPartyInvalidation(audience, "left");
    return { success: true };
  }),

  end: protectedProcedure.input(partyIdInput).mutation(async ({ ctx, input }) => {
    const { db, membership } = await membershipFor(input.partyId, ctx.user.id);
    if (!membership || membership.role !== "host") throw new TRPCError({ code: "FORBIDDEN", message: "Only the Watch Party host can end the room" });
    const audience = await getPartyAudience(db, input.partyId);
    await db.delete(watchPartyMembers).where(eq(watchPartyMembers.partyId, input.partyId));
    await db.delete(watchParties).where(eq(watchParties.id, input.partyId));
    emitPartyInvalidation(audience, "ended");
    return { success: true };
  }),
});
