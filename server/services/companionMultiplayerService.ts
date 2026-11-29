/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Consent-first companion multiplayer service. It intentionally handles only opaque
 * coarse proximity cells and never accepts or persists raw device coordinates.
 */
import { and, asc, eq, gt, inArray } from "drizzle-orm";
import { createHash, randomUUID } from "node:crypto";
import {
  companionBattles,
  companionBreedingParticipants,
  companionBreedingSessions,
  companionInvitations,
  companionLineages,
  companionNearbyPresence,
  companionOffspring,
  userCompanions,
  users,
} from "../../drizzle/schema";
import { getDb } from "../db";
import { realtimeManager } from "./realtimeSubscriptions";

const PRESENCE_TTL_MS = 10 * 60_000;
const INVITATION_TTL_MS = 5 * 60_000;

type RangePreset = "same_cell" | "nearby_community" | "friends_only";
type PresenceStatus = "available" | "busy";

function expiresIn(milliseconds: number) {
  return new Date(Date.now() + milliseconds);
}

function requireOpaqueCell(value: string) {
  const cell = value.trim();
  if (!/^[A-Za-z0-9_-]{4,96}$/.test(cell)) {
    throw new Error("Nearby activities require an opaque coarse proximity cell");
  }
  return cell;
}

function deterministicNumber(seed: string, userId: number) {
  return Number.parseInt(createHash("sha256").update(`${seed}:${userId}`).digest("hex").slice(0, 8), 16);
}

async function getActivePresence(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db
    .select()
    .from(companionNearbyPresence)
    .where(and(eq(companionNearbyPresence.userId, userId), eq(companionNearbyPresence.enabled, true), gt(companionNearbyPresence.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
}

async function requireNearbyPair(initiatorUserId: number, recipientUserId: number) {
  if (initiatorUserId === recipientUserId) throw new Error("You cannot invite yourself");
  const [initiator, recipient] = await Promise.all([getActivePresence(initiatorUserId), getActivePresence(recipientUserId)]);
  if (!initiator || !recipient || initiator.proximityCell !== recipient.proximityCell) {
    throw new Error("Both users must opt in to the same nearby community before inviting");
  }
  if (recipient.activityStatus !== "available") throw new Error("This companion is not currently available");
  return { initiator, recipient };
}

async function requireCompanion(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const rows = await db.select().from(userCompanions).where(eq(userCompanions.userId, userId)).limit(1);
  if (!rows[0]) throw new Error("Choose a companion before joining multiplayer activities");
  return rows[0];
}

export async function setNearbyCompanionPresence(
  userId: number,
  input: { enabled: boolean; proximityCell?: string; rangePreset?: RangePreset; activityStatus?: PresenceStatus },
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  if (!input.enabled) {
    await db
      .insert(companionNearbyPresence)
      .values({ userId, proximityCell: "disabled", enabled: false, expiresAt: new Date(), lastSeenAt: new Date() })
      .onDuplicateKeyUpdate({ set: { enabled: false, expiresAt: new Date(), lastSeenAt: new Date() } });
    return { enabled: false };
  }
  await requireCompanion(userId);
  const proximityCell = requireOpaqueCell(input.proximityCell ?? "");
  const expiresAt = expiresIn(PRESENCE_TTL_MS);
  await db
    .insert(companionNearbyPresence)
    .values({
      userId,
      proximityCell,
      rangePreset: input.rangePreset ?? "same_cell",
      activityStatus: input.activityStatus ?? "available",
      enabled: true,
      expiresAt,
      lastSeenAt: new Date(),
    })
    .onDuplicateKeyUpdate({
      set: {
        proximityCell,
        rangePreset: input.rangePreset ?? "same_cell",
        activityStatus: input.activityStatus ?? "available",
        enabled: true,
        expiresAt,
        lastSeenAt: new Date(),
      },
    });
  return { enabled: true, expiresAt };
}

export async function listNearbyCompanions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const presence = await getActivePresence(userId);
  if (!presence) return [];
  // Friendship filtering is deliberately unavailable until Streama has a verified mutual
  // friend relationship query in this service. Do not silently broaden a friends-only choice.
  if (presence.rangePreset === "friends_only") return [];
  const rows = await db
    .select({
      userId: companionNearbyPresence.userId,
      activityStatus: companionNearbyPresence.activityStatus,
      displayName: userCompanions.displayName,
      petType: userCompanions.petType,
      level: userCompanions.level,
      userName: users.name,
    })
    .from(companionNearbyPresence)
    .innerJoin(userCompanions, eq(userCompanions.userId, companionNearbyPresence.userId))
    .leftJoin(users, eq(users.id, companionNearbyPresence.userId))
    .where(
      and(
        eq(companionNearbyPresence.proximityCell, presence.proximityCell),
        eq(companionNearbyPresence.enabled, true),
        eq(companionNearbyPresence.activityStatus, "available"),
        gt(companionNearbyPresence.expiresAt, new Date()),
      ),
    );
  return rows.filter(row => row.userId !== userId && row.activityStatus === "available").map(row => ({
    userId: row.userId,
    companionName: row.displayName,
    petType: row.petType,
    level: row.level,
    activityStatus: row.activityStatus,
    label: "In your nearby community",
    userLabel: row.userName ? row.userName.slice(0, 32) : "Streama member",
  }));
}

async function createInvitation(
  invitationType: "battle" | "breed",
  sessionId: string,
  inviterUserId: number,
  recipientUserId: number,
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const invitation = { id: randomUUID(), invitationType, sessionId, inviterUserId, recipientUserId, expiresAt: expiresIn(INVITATION_TTL_MS) } as const;
  await db.insert(companionInvitations).values(invitation);
  realtimeManager.sendToUser(String(recipientUserId), { type: "companion:multiplayer_invite", invitation: { id: invitation.id, invitationType, sessionId, fromUserId: inviterUserId } });
  return invitation;
}

export async function createBattleInvite(initiatorUserId: number, opponentUserId: number) {
  await Promise.all([requireCompanion(initiatorUserId), requireCompanion(opponentUserId), requireNearbyPair(initiatorUserId, opponentUserId)]);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const battleId = randomUUID();
  const seed = randomUUID();
  await db.insert(companionBattles).values({ id: battleId, initiatorUserId, opponentUserId, resolutionSeed: seed, expiresAt: expiresIn(INVITATION_TTL_MS) });
  return { battleId, invitation: await createInvitation("battle", battleId, initiatorUserId, opponentUserId) };
}

export async function respondToBattleInvite(userId: number, invitationId: string, accept: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const invitation = (await db.select().from(companionInvitations).where(eq(companionInvitations.id, invitationId)).limit(1))[0];
  if (!invitation || invitation.invitationType !== "battle" || invitation.recipientUserId !== userId || invitation.status !== "pending" || invitation.expiresAt <= new Date()) throw new Error("This battle invitation is no longer available");
  await db.update(companionInvitations).set({ status: accept ? "accepted" : "declined", respondedAt: new Date() }).where(eq(companionInvitations.id, invitationId));
  await db.update(companionBattles).set({ status: accept ? "ready" : "cancelled" }).where(eq(companionBattles.id, invitation.sessionId));
  realtimeManager.sendToUser(String(invitation.inviterUserId), { type: "companion:battle_response", battleId: invitation.sessionId, accepted: accept });
  return { battleId: invitation.sessionId, accepted: accept };
}

export async function resolveBattle(_userId: number, _battleId: string) {
  throw new Error("Companion battle resolution is unavailable until Streama implements an atomic, transaction-safe outcome transition.");
}

export async function createBreedingSession(initiatorUserId: number, recipientUserIds: number[]) {
  const uniqueRecipients = [...new Set(recipientUserIds)].filter(id => id !== initiatorUserId);
  if (uniqueRecipients.length < 1 || uniqueRecipients.length > 2) throw new Error("Breeding requires one or two invited participants for a total of two or three parents");
  await Promise.all([requireCompanion(initiatorUserId), ...uniqueRecipients.map(id => requireCompanion(id)), ...uniqueRecipients.map(id => requireNearbyPair(initiatorUserId, id))]);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const sessionId = randomUUID();
  const initiatorCompanion = await requireCompanion(initiatorUserId);
  await db.insert(companionBreedingSessions).values({ id: sessionId, initiatorUserId, resolutionSeed: randomUUID(), expiresAt: expiresIn(INVITATION_TTL_MS) });
  await db.insert(companionBreedingParticipants).values({ sessionId, userId: initiatorUserId, parentCompanionId: initiatorCompanion.id, status: "accepted", joinedAt: new Date() });
  const invitations = [];
  for (const recipientUserId of uniqueRecipients) {
    const companion = await requireCompanion(recipientUserId);
    await db.insert(companionBreedingParticipants).values({ sessionId, userId: recipientUserId, parentCompanionId: companion.id, status: "invited" });
    invitations.push(await createInvitation("breed", sessionId, initiatorUserId, recipientUserId));
  }
  return { sessionId, invitations };
}

export async function respondToBreedingInvite(userId: number, invitationId: string, accept: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const invitation = (await db.select().from(companionInvitations).where(eq(companionInvitations.id, invitationId)).limit(1))[0];
  if (!invitation || invitation.invitationType !== "breed" || invitation.recipientUserId !== userId || invitation.status !== "pending" || invitation.expiresAt <= new Date()) throw new Error("This breeding invitation is no longer available");
  await db.update(companionInvitations).set({ status: accept ? "accepted" : "declined", respondedAt: new Date() }).where(eq(companionInvitations.id, invitationId));
  await db.update(companionBreedingParticipants).set({ status: accept ? "accepted" : "withdrawn", joinedAt: accept ? new Date() : null }).where(and(eq(companionBreedingParticipants.sessionId, invitation.sessionId), eq(companionBreedingParticipants.userId, userId)));
  if (!accept) await db.update(companionBreedingSessions).set({ status: "cancelled" }).where(eq(companionBreedingSessions.id, invitation.sessionId));
  realtimeManager.sendToUser(String(invitation.inviterUserId), { type: "companion:breed_response", sessionId: invitation.sessionId, accepted: accept });
  return { sessionId: invitation.sessionId, accepted: accept };
}

const hybridSkillName = (skills: string[]) => {
  const key = [...new Set(skills)].sort().join("+");
  if (key.includes("discovery_sense") && key.includes("queue_flow")) return "trailweaver";
  if (key.includes("party_pulse") && key.includes("social_harmony")) return "gatherglow";
  if (key.includes("echo_memory") && key.includes("discovery_sense")) return "resonance_map";
  return skills.length >= 3 ? "chorus_core" : skills[0] ?? "chorus_core";
};

export async function completeBreedingSession(_userId: number, _sessionId: string) {
  throw new Error("Companion breeding completion is unavailable until Streama implements an atomic, transaction-safe lineage and offspring transition.");
}

export async function getCompanionMultiplayerState(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [presence, offspring, invitations] = await Promise.all([
    getActivePresence(userId),
    db.select().from(companionOffspring).where(eq(companionOffspring.ownerUserId, userId)),
    db.select().from(companionInvitations).where(and(eq(companionInvitations.recipientUserId, userId), eq(companionInvitations.status, "pending"), gt(companionInvitations.expiresAt, new Date()))),
  ]);
  return { presence, offspring, invitations };
}
