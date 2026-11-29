/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  completeBreedingSession,
  createBattleInvite,
  createBreedingSession,
  getCompanionMultiplayerState,
  listNearbyCompanions,
  resolveBattle,
  respondToBattleInvite,
  respondToBreedingInvite,
  setNearbyCompanionPresence,
} from "../services/companionMultiplayerService";

const presenceInput = z.object({
  enabled: z.boolean(),
  proximityCell: z.string().max(96).optional(),
  rangePreset: z.enum(["same_cell", "nearby_community", "friends_only"]).optional(),
  activityStatus: z.enum(["available", "busy"]).optional(),
});

export const companionMultiplayerRouter = router({
  getState: protectedProcedure.query(({ ctx }) => getCompanionMultiplayerState(ctx.user.id)),
  setPresence: protectedProcedure.input(presenceInput).mutation(({ ctx, input }) => setNearbyCompanionPresence(ctx.user.id, input)),
  listNearby: protectedProcedure.query(({ ctx }) => listNearbyCompanions(ctx.user.id)),
  inviteBattle: protectedProcedure.input(z.object({ recipientUserId: z.number().int().positive() })).mutation(({ ctx, input }) => createBattleInvite(ctx.user.id, input.recipientUserId)),
  respondBattle: protectedProcedure.input(z.object({ invitationId: z.string().uuid(), accept: z.boolean() })).mutation(({ ctx, input }) => respondToBattleInvite(ctx.user.id, input.invitationId, input.accept)),
  resolveBattle: protectedProcedure.input(z.object({ battleId: z.string().uuid() })).mutation(({ ctx, input }) => resolveBattle(ctx.user.id, input.battleId)),
  createBreedingSession: protectedProcedure.input(z.object({ recipientUserIds: z.array(z.number().int().positive()).min(1).max(2) })).mutation(({ ctx, input }) => createBreedingSession(ctx.user.id, input.recipientUserIds)),
  respondBreeding: protectedProcedure.input(z.object({ invitationId: z.string().uuid(), accept: z.boolean() })).mutation(({ ctx, input }) => respondToBreedingInvite(ctx.user.id, input.invitationId, input.accept)),
  completeBreeding: protectedProcedure.input(z.object({ sessionId: z.string().uuid() })).mutation(({ ctx, input }) => completeBreedingSession(ctx.user.id, input.sessionId)),
});
