import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  STREAMA_ASSISTANT_RESPONSE_STYLES,
  STREAMA_ASSISTANT_ROUTE_CATEGORIES,
} from "../../shared/streamaAssistant";
import {
  clearStreamaAssistantMemory,
  getStreamaAssistantReply,
  getStreamaAssistantState,
  recordStreamaAssistantFeedback,
  startStreamaAssistantVoiceSession,
  updateStreamaAssistantSettings,
} from "../services/streamaAssistantService";

export const streamaAssistantRouter = router({
  getState: protectedProcedure.query(({ ctx }) => getStreamaAssistantState(ctx.user.id)),
  updateSettings: protectedProcedure
    .input(z.object({
      enabled: z.boolean().optional(),
      learningEnabled: z.boolean().optional(),
      responseStyle: z.enum(STREAMA_ASSISTANT_RESPONSE_STYLES).optional(),
    }).refine(value => Object.values(value).some(item => item !== undefined), { message: "Choose at least one assistant setting to update." }))
    .mutation(({ ctx, input }) => updateStreamaAssistantSettings(ctx.user.id, input)),
  startVoiceSession: protectedProcedure
    .input(z.object({ routeCategory: z.enum(STREAMA_ASSISTANT_ROUTE_CATEGORIES) }).optional())
    .mutation(({ ctx, input }) =>
      startStreamaAssistantVoiceSession(
        ctx.user.id,
        ctx.user.name,
        input?.routeCategory ?? "general"
      )
    ),
  ask: protectedProcedure
    .input(z.object({ message: z.string().trim().max(500).optional(), routeCategory: z.enum(STREAMA_ASSISTANT_ROUTE_CATEGORIES) }))
    .mutation(({ ctx, input }) => getStreamaAssistantReply(ctx.user.id, input.message, input.routeCategory)),
  recordFeedback: protectedProcedure
    .input(z.object({ signal: z.enum(["helpful", "not_helpful"]), routeCategory: z.enum(STREAMA_ASSISTANT_ROUTE_CATEGORIES) }))
    .mutation(({ ctx, input }) => recordStreamaAssistantFeedback(ctx.user.id, input.signal, input.routeCategory)),
  clearMemory: protectedProcedure.mutation(({ ctx }) => clearStreamaAssistantMemory(ctx.user.id)),
});
