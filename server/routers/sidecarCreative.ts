import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import {
  generateSidecarVideo,
  getSidecarCreativeCapabilities,
} from "../services/sidecarCreativeGeneration";

export const sidecarCreativeRouter = router({
  capabilities: publicProcedure.query(() => getSidecarCreativeCapabilities()),

  generateVideo: protectedProcedure
    .input(
      z.object({
        prompt: z.string().trim().min(20).max(2_000),
        requestedDurationSeconds: z.number().int().min(4).max(15).default(8),
      })
    )
    .mutation(async ({ ctx, input }) =>
      generateSidecarVideo({
        userId: ctx.user.id,
        prompt: input.prompt,
        requestedDurationSeconds: input.requestedDurationSeconds,
      })
    ),
});
