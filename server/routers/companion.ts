import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { COMPANION_ROUTE_CATEGORIES, COMPANION_TYPES } from "../../shared/companion";
import { getCompanionReply, getCompanionSkillGuidance, getCompanionState, recordCompanionInteraction, selectCompanion, setCompanionRoaming, updateCompanionProfile } from "../services/companionService";
import { approveCompanionCollectible, getCompanionCollectibleState, revokeCompanionCollectibleApproval } from "../services/companionCollectibleService";

const clientInteractions = ["pet", "reflection_requested"] as const;

export const companionRouter = router({
  getState: protectedProcedure.query(({ ctx }) => getCompanionState(ctx.user.id)),

  select: protectedProcedure
    .input(z.object({ petType: z.enum(COMPANION_TYPES), displayName: z.string().trim().min(1).max(64) }))
    .mutation(({ ctx, input }) => selectCompanion(ctx.user.id, input.petType, input.displayName)),

  setRoaming: protectedProcedure
    .input(z.object({ roamingEnabled: z.boolean() }))
    .mutation(({ ctx, input }) => setCompanionRoaming(ctx.user.id, input.roamingEnabled)),

  updateProfile: protectedProcedure
    .input(z.object({
      petType: z.enum(COMPANION_TYPES).optional(),
      displayName: z.string().trim().min(1).max(64).optional(),
      appearance: z.object({
        accent: z.enum(["cyan", "violet", "rose", "emerald", "amber"]).optional(),
        badge: z.enum(["spark", "wave", "note", "star"]).optional(),
      }).optional(),
    }))
    .mutation(({ ctx, input }) => updateCompanionProfile(ctx.user.id, input)),

  interact: protectedProcedure
    .input(z.object({ interactionType: z.enum(clientInteractions), route: z.enum(COMPANION_ROUTE_CATEGORIES).optional() }))
    .mutation(({ ctx, input }) => recordCompanionInteraction(ctx.user.id, input.interactionType, { route: input.route ?? "unknown", source: "client" })),

  reflect: protectedProcedure
    .mutation(({ ctx }) => recordCompanionInteraction(ctx.user.id, "reflection_requested", { route: "/listening-history", source: "explicit_reflection" })),

  ask: protectedProcedure
    .input(z.object({ message: z.string().trim().max(500).optional() }))
    .mutation(({ ctx, input }) => getCompanionReply(ctx.user.id, input.message)),

  guide: protectedProcedure
    .input(z.object({ routeCategory: z.enum(COMPANION_ROUTE_CATEGORIES) }))
    .mutation(({ ctx, input }) => getCompanionSkillGuidance(ctx.user.id, input.routeCategory)),

  collectibleState: protectedProcedure.query(({ ctx }) => getCompanionCollectibleState(ctx.user.id)),

  approveCollectible: protectedProcedure
    .input(z.object({ ownerAcknowledgement: z.literal(true) }))
    .mutation(({ ctx, input }) => approveCompanionCollectible(ctx.user.id, input.ownerAcknowledgement)),

  revokeCollectibleApproval: protectedProcedure
    .mutation(({ ctx }) => revokeCompanionCollectibleApproval(ctx.user.id)),
});
