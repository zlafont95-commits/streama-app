/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Collaborative queue access is granted only to the host or an explicit queue
 * participant. Votes are persisted with a unique queue-track-user constraint.
 */
import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { and, asc, eq, or, sql } from "drizzle-orm";
import { z } from "zod";
import { collaborativeMusicQueues, queueParticipants, queueTracks, queueTrackVotes, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

function broadcastQueueInvalidation(queueId: string, action: "joined" | "voted" | "track_removed") {
  realtimeManager.broadcast(`queue:${queueId}`, { type: "queue:updated", action, data: { source: "collaborative_queue" } });
}

async function requireQueueAccess(userId: number, queueId: string) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
  const queue = await db.select().from(collaborativeMusicQueues).where(eq(collaborativeMusicQueues.id, queueId)).limit(1);
  if (!queue[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Queue not found" });
  if (queue[0].hostId === userId) return { db, queue: queue[0], role: "host" };
  const membership = await db.select().from(queueParticipants).where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, userId))).limit(1);
  if (!membership[0]) throw new TRPCError({ code: "FORBIDDEN", message: "Join this queue before viewing or changing it" });
  return { db, queue: queue[0], role: membership[0].role };
}

export const collaborativeQueueRouter = router({
  listMine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const [hosted, joined] = await Promise.all([
      db.select().from(collaborativeMusicQueues).where(eq(collaborativeMusicQueues.hostId, ctx.user.id)),
      db.select({ queue: collaborativeMusicQueues, role: queueParticipants.role }).from(queueParticipants).innerJoin(collaborativeMusicQueues, eq(queueParticipants.queueId, collaborativeMusicQueues.id)).where(eq(queueParticipants.userId, ctx.user.id)),
    ]);
    const queues = new Map(hosted.map(queue => [queue.id, { ...queue, role: "host" }]));
    joined.forEach(({ queue, role }) => queues.set(queue.id, { ...queue, role }));
    return [...queues.values()].sort((left, right) => right.updatedAt.getTime() - left.updatedAt.getTime());
  }),

  create: protectedProcedure.input(z.object({ name: z.string().trim().min(1).max(200) })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const queueId = randomUUID();
    await db.insert(collaborativeMusicQueues).values({ id: queueId, name: input.name, hostId: ctx.user.id, isActive: true });
    await db.insert(queueParticipants).values({ queueId, userId: ctx.user.id, role: "host" });
    return { queueId };
  }),

  join: protectedProcedure.input(z.object({ queueId: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });
    const queue = await db.select().from(collaborativeMusicQueues).where(eq(collaborativeMusicQueues.id, input.queueId)).limit(1);
    if (!queue[0] || !queue[0].isActive) throw new TRPCError({ code: "NOT_FOUND", message: "Active queue not found" });
    const membership = await db.select().from(queueParticipants).where(and(eq(queueParticipants.queueId, input.queueId), eq(queueParticipants.userId, ctx.user.id))).limit(1);
    if (!membership[0] && queue[0].hostId !== ctx.user.id) {
      await db.insert(queueParticipants).values({ queueId: input.queueId, userId: ctx.user.id, role: "guest" });
      broadcastQueueInvalidation(input.queueId, "joined");
    }
    return { queueId: input.queueId, joined: true };
  }),

  get: protectedProcedure.input(z.object({ queueId: z.string().uuid() })).query(async ({ ctx, input }) => {
    const { db, queue, role } = await requireQueueAccess(ctx.user.id, input.queueId);
    const [tracks, participants] = await Promise.all([
      db.select().from(queueTracks).where(eq(queueTracks.queueId, input.queueId)).orderBy(asc(queueTracks.position)),
      db.select({ userId: queueParticipants.userId, role: queueParticipants.role, name: users.name }).from(queueParticipants).leftJoin(users, eq(queueParticipants.userId, users.id)).where(eq(queueParticipants.queueId, input.queueId)),
    ]);
    return { queue, role, tracks, participants };
  }),

  addTrack: protectedProcedure.input(z.object({ queueId: z.string().uuid(), trackId: z.string().trim().min(1).max(100), title: z.string().trim().min(1).max(300), artist: z.string().trim().max(300).optional(), duration: z.number().int().positive().max(86_400).optional() })).mutation(async ({ ctx, input }) => {
    await requireQueueAccess(ctx.user.id, input.queueId);
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Collaborative queue track submission is unavailable until Streama can verify track identity against an authorized catalog or persisted creator media.",
    });
  }),

  vote: protectedProcedure.input(z.object({ queueId: z.string().uuid(), queueTrackId: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    const { db } = await requireQueueAccess(ctx.user.id, input.queueId);
    const track = await db.select().from(queueTracks).where(and(eq(queueTracks.id, input.queueTrackId), eq(queueTracks.queueId, input.queueId))).limit(1);
    if (!track[0]) throw new TRPCError({ code: "NOT_FOUND", message: "Queue track not found" });
    const previousVote = await db.select().from(queueTrackVotes).where(and(eq(queueTrackVotes.queueId, input.queueId), eq(queueTrackVotes.trackId, input.queueTrackId), eq(queueTrackVotes.userId, ctx.user.id))).limit(1);
    if (previousVote[0]) return { voted: false, alreadyVoted: true, votes: track[0].votes };
    await db.insert(queueTrackVotes).values({ queueId: input.queueId, trackId: input.queueTrackId, userId: ctx.user.id });
    await db.update(queueTracks).set({ votes: sql`${queueTracks.votes} + 1` }).where(and(eq(queueTracks.id, input.queueTrackId), eq(queueTracks.queueId, input.queueId)));
    broadcastQueueInvalidation(input.queueId, "voted");
    return { voted: true, alreadyVoted: false, votes: track[0].votes + 1 };
  }),

  removeTrack: protectedProcedure.input(z.object({ queueId: z.string().uuid(), queueTrackId: z.string().uuid() })).mutation(async ({ ctx, input }) => {
    const { db, role } = await requireQueueAccess(ctx.user.id, input.queueId);
    if (role !== "host") throw new TRPCError({ code: "FORBIDDEN", message: "Only the queue host can remove tracks" });
    await db.delete(queueTracks).where(and(eq(queueTracks.id, input.queueTrackId), eq(queueTracks.queueId, input.queueId)));
    broadcastQueueInvalidation(input.queueId, "track_removed");
    return { success: true };
  }),
});
