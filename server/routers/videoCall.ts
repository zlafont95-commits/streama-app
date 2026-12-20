import { and, desc, eq, inArray, isNotNull, or } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { userFriendships, users, videoCallParticipants, videoCallRooms } from "../../drizzle/schema";
import { getDb } from "../db";
import { isLiveKitConfigured, issueLiveKitJoinToken } from "../services/livekitService";
import { protectedProcedure, router } from "../_core/trpc";
import { realtimeManager } from "../services/realtimeSubscriptions";

const callIdInput = z.object({ callId: z.number().int().positive() });

async function getParticipant(callId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

  const [participant] = await db
    .select()
    .from(videoCallParticipants)
    .where(and(eq(videoCallParticipants.callId, callId), eq(videoCallParticipants.userId, userId)))
    .limit(1);
  return participant;
}

async function requireAcceptedParticipant(callId: number, userId: number) {
  const participant = await getParticipant(callId, userId);
  if (!participant || participant.status !== "accepted") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Accept this call invitation before joining." });
  }
  return participant;
}

async function requireHost(callId: number, userId: number) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

  const [call] = await db.select().from(videoCallRooms).where(eq(videoCallRooms.id, callId)).limit(1);
  if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call room not found" });
  if (call.hostId !== userId) throw new TRPCError({ code: "FORBIDDEN", message: "Only the call host can manage this room." });
  return call;
}

async function emitCallInvalidation(callId: number) {
  const db = await getDb();
  if (!db) return;
  const participants = await db
    .select({ userId: videoCallParticipants.userId })
    .from(videoCallParticipants)
    .where(eq(videoCallParticipants.callId, callId));
  participants.forEach(({ userId }) => {
    realtimeManager.sendToUser(String(userId), { type: "video_call", action: "updated", data: { source: "private_call" } });
  });
}

export const videoCallRouter = router({
  configuration: protectedProcedure.query(() => ({ configured: isLiveKitConfigured() })),

  eligibleContacts: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    const friendships = await db
      .select()
      .from(userFriendships)
      .where(and(eq(userFriendships.status, "accepted"), or(eq(userFriendships.requesterId, ctx.user.id), eq(userFriendships.recipientId, ctx.user.id))));
    const ids = friendships.map(friendship => friendship.requesterId === ctx.user.id ? friendship.recipientId : friendship.requesterId);
    if (!ids.length) return [];
    const contacts = await db.select({ id: users.id, name: users.name }).from(users).where(and(inArray(users.id, ids), isNotNull(users.name)));
    return contacts.map(contact => ({ id: contact.id, name: contact.name as string }));
  }),

  listMine: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const memberships = await db
      .select({ call: videoCallRooms, participant: videoCallParticipants, host: users })
      .from(videoCallParticipants)
      .innerJoin(videoCallRooms, eq(videoCallParticipants.callId, videoCallRooms.id))
      .innerJoin(users, eq(videoCallRooms.hostId, users.id))
      .where(eq(videoCallParticipants.userId, ctx.user.id))
      .orderBy(desc(videoCallRooms.createdAt));

    return memberships.map(({ call, participant, host }) => ({
      ...call,
      membershipStatus: participant.status,
      hostName: host.name,
      isHost: call.hostId === ctx.user.id,
    }));
  }),

  create: protectedProcedure
    .input(z.object({
      title: z.string().trim().min(2).max(160),
      participantIds: z.array(z.number().int().positive()).min(1).max(8),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

      const inviteeIds = [...new Set(input.participantIds)].filter(id => id !== ctx.user.id);
      if (!inviteeIds.length) throw new TRPCError({ code: "BAD_REQUEST", message: "Invite at least one other member." });

      const blockedRelationships = await db.select({ requesterId: userFriendships.requesterId, recipientId: userFriendships.recipientId }).from(userFriendships).where(and(eq(userFriendships.status, "blocked"), or(
        and(eq(userFriendships.requesterId, ctx.user.id), inArray(userFriendships.recipientId, inviteeIds)),
        and(eq(userFriendships.recipientId, ctx.user.id), inArray(userFriendships.requesterId, inviteeIds)),
      )));
      if (blockedRelationships.length) throw new TRPCError({ code: "FORBIDDEN", message: "One or more call invitations are unavailable." });

      const invitees = await db.select({ id: users.id }).from(users).where(inArray(users.id, inviteeIds));
      if (invitees.length !== inviteeIds.length) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "One or more invitees are unavailable." });
      }

      const acceptedFriendships = await db
        .select({ requesterId: userFriendships.requesterId, recipientId: userFriendships.recipientId })
        .from(userFriendships)
        .where(and(eq(userFriendships.status, "accepted"), or(
          and(eq(userFriendships.requesterId, ctx.user.id), inArray(userFriendships.recipientId, inviteeIds)),
          and(eq(userFriendships.recipientId, ctx.user.id), inArray(userFriendships.requesterId, inviteeIds)),
        )));
      const eligibleInviteeIds = new Set(acceptedFriendships.map(friendship => friendship.requesterId === ctx.user.id ? friendship.recipientId : friendship.requesterId));
      if (inviteeIds.some(id => !eligibleInviteeIds.has(id))) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Private calls can only invite accepted Streama friends." });
      }

      const roomName = `streama-call-${crypto.randomUUID()}`;
      const [insertedRoom] = await db.insert(videoCallRooms).values({
        hostId: ctx.user.id,
        roomName,
        title: input.title,
        status: "waiting",
      });
      const callId = Number((insertedRoom as any).insertId);
      if (!callId) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to create call room" });

      await db.insert(videoCallParticipants).values([
        { callId, userId: ctx.user.id, status: "accepted", respondedAt: new Date() },
        ...inviteeIds.map(userId => ({ callId, userId, status: "pending" as const })),
      ]);
      await emitCallInvalidation(callId);
      return { callId };
    }),

  respond: protectedProcedure
    .input(callIdInput.extend({ response: z.enum(["accepted", "declined"]) }))
    .mutation(async ({ ctx, input }) => {
      const participant = await getParticipant(input.callId, ctx.user.id);
      if (!participant || participant.status !== "pending") {
        throw new TRPCError({ code: "FORBIDDEN", message: "No pending call invitation is available." });
      }
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
      await db.update(videoCallParticipants)
        .set({ status: input.response, respondedAt: new Date() })
        .where(eq(videoCallParticipants.id, participant.id));
      await emitCallInvalidation(input.callId);
      return { success: true };
    }),

  getCall: protectedProcedure.input(callIdInput).query(async ({ ctx, input }) => {
    await requireAcceptedParticipant(input.callId, ctx.user.id);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });

    const [call] = await db.select().from(videoCallRooms).where(eq(videoCallRooms.id, input.callId)).limit(1);
    if (!call) throw new TRPCError({ code: "NOT_FOUND", message: "Call room not found" });

    const participants = await db
      .select({ id: users.id, name: users.name, status: videoCallParticipants.status, joinedAt: videoCallParticipants.joinedAt })
      .from(videoCallParticipants)
      .innerJoin(users, eq(videoCallParticipants.userId, users.id))
      .where(eq(videoCallParticipants.callId, input.callId));

    return { ...call, participants };
  }),

  start: protectedProcedure.input(callIdInput).mutation(async ({ ctx, input }) => {
    const call = await requireHost(input.callId, ctx.user.id);
    if (call.status === "ended") throw new TRPCError({ code: "BAD_REQUEST", message: "This call has ended." });
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    await db.update(videoCallRooms).set({ status: "active", startedAt: call.startedAt ?? new Date() }).where(eq(videoCallRooms.id, input.callId));
    await emitCallInvalidation(input.callId);
    return { success: true };
  }),

  end: protectedProcedure.input(callIdInput).mutation(async ({ ctx, input }) => {
    await requireHost(input.callId, ctx.user.id);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    await db.update(videoCallRooms).set({ status: "ended", endedAt: new Date() }).where(eq(videoCallRooms.id, input.callId));
    await emitCallInvalidation(input.callId);
    return { success: true };
  }),

  getJoinToken: protectedProcedure.input(callIdInput).query(async ({ ctx, input }) => {
    await requireAcceptedParticipant(input.callId, ctx.user.id);
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable" });
    const [call] = await db.select().from(videoCallRooms).where(eq(videoCallRooms.id, input.callId)).limit(1);
    if (!call || call.status !== "active") {
      throw new TRPCError({ code: "BAD_REQUEST", message: "The host must start this call before you can join." });
    }

    const result = await issueLiveKitJoinToken({
      roomName: call.roomName,
      identity: `streama-user-${ctx.user.id}`,
      participantName: ctx.user.name ?? "Streama member",
    });
    await db.update(videoCallParticipants)
      .set({ joinedAt: new Date() })
      .where(and(eq(videoCallParticipants.callId, input.callId), eq(videoCallParticipants.userId, ctx.user.id)));
    await emitCallInvalidation(input.callId);
    return result;
  }),
});
