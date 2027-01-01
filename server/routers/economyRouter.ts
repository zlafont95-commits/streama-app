import { TRPCError } from "@trpc/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { db } from "../db";
import { users } from "../../drizzle/schema";
import {
  authorizeAction,
  ECONOMY_CONFIG,
  UserEntitlementState,
} from "../services/entitlementService";

function toEntitlementState(dbUser: any): UserEntitlementState {
  return {
    userId: String(dbUser.id),
    trialStartDate: dbUser.trialStartDate ? new Date(dbUser.trialStartDate) : new Date(),
    isPromoTier: Boolean(dbUser.isPromoTier),
    dailyFreeTokensRemaining:
      typeof dbUser.dailyFreeTokensRemaining === "number"
        ? dbUser.dailyFreeTokensRemaining
        : ECONOMY_CONFIG.DAILY_FREE_AI_TOKENS,
    dailyCreatorUsesRemaining:
      typeof dbUser.dailyCreatorUsesRemaining === "number"
        ? dbUser.dailyCreatorUsesRemaining
        : ECONOMY_CONFIG.DAILY_FREE_FULL_CREATOR_LIMIT,
    lastTokenResetAt: dbUser.lastTokenResetAt ? new Date(dbUser.lastTokenResetAt) : new Date(),
    purchasedTokens: Number(dbUser.purchasedTokens ?? 0),
    streamPoints: Number(dbUser.streamPoints ?? 0),
    monthlySpMarketplaceSpent: Number(dbUser.monthlySpMarketplaceSpent ?? 0),
    hasActiveSubscription: Boolean(dbUser.hasActiveSubscription),
  };
}

export const economyRouter = router({
  getBalance: protectedProcedure.query(async ({ ctx }) => {
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, ctx.user.id));

    if (!dbUser) {
      throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
    }
    return toEntitlementState(dbUser);
  }),

  earnStreamPoints: protectedProcedure
    .input(
      z.object({
        activityType: z.enum([
          "WATCH_STREAM",
          "LISTEN_PODCAST",
          "HOST_PODCAST",
          "SAVE_PODCAST",
          "CHAT_MESSAGE",
          "CREATE_CONTENT",
          "REPOST_CONTENT",
        ]),
        amount: z.number().int().min(1).max(500).default(5),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id));

      const currentSp = Number((dbUser as any)?.streamPoints ?? 0);
      const updatedSp = currentSp + input.amount;

      await db
        .update(users)
        .set({ streamPoints: updatedSp } as any)
        .where(eq(users.id, ctx.user.id));

      return { streamPoints: updatedSp, earned: input.amount };
    }),

  consumeCreatorOrAiQuota: protectedProcedure
    .input(
      z.object({
        actionType: z.enum([
          "AI_OR_CREATOR_GENERATE",
          "FULL_CREATOR_SUITE",
          "STUDIO_PRO_RENDER",
          "CREATOR_MONETIZE_PUBLISH",
          "MULTI_TRACK_AI_GENERATE",
        ]),
        tokenCost: z.number().int().min(1).default(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id));

      const state = toEntitlementState(dbUser);
      const decision = authorizeAction(state, input.actionType, input.tokenCost, "FREE_DAILY");

      if (!decision.allowed) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: decision.message,
        });
      }

      await db
        .update(users)
        .set({
          dailyFreeTokensRemaining: state.dailyFreeTokensRemaining,
          dailyCreatorUsesRemaining: state.dailyCreatorUsesRemaining,
          lastTokenResetAt: state.lastTokenResetAt,
          purchasedTokens: state.purchasedTokens,
        } as any)
        .where(eq(users.id, ctx.user.id));

      return { allowed: true, state };
    }),

  purchaseTokensWithSp: protectedProcedure.mutation(async ({ ctx }) => {
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.id, ctx.user.id));

    const state = toEntitlementState(dbUser);
    if (state.streamPoints < ECONOMY_CONFIG.SP_PER_TOKEN_PACK) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: `Requires ${ECONOMY_CONFIG.SP_PER_TOKEN_PACK} StreamPoints.`,
      });
    }

    const updatedSp = state.streamPoints - ECONOMY_CONFIG.SP_PER_TOKEN_PACK;
    const updatedTokens = state.purchasedTokens + ECONOMY_CONFIG.TOKENS_PER_PACK;

    await db
      .update(users)
      .set({
        streamPoints: updatedSp,
        purchasedTokens: updatedTokens,
      } as any)
      .where(eq(users.id, ctx.user.id));

    return { streamPoints: updatedSp, purchasedTokens: updatedTokens };
  }),

  redeemUnlimitedSubscriptionWithSp: protectedProcedure
    .input(z.object({ spCost: z.number().int().default(1500) }))
    .mutation(async ({ ctx, input }) => {
      const [dbUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id));

      const state = toEntitlementState(dbUser);
      if (state.streamPoints < input.spCost) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Not enough StreamPoints to unlock unlimited subscription.",
        });
      }

      const updatedSp = state.streamPoints - input.spCost;
      await db
        .update(users)
        .set({
          streamPoints: updatedSp,
          hasActiveSubscription: true,
        } as any)
        .where(eq(users.id, ctx.user.id));

      return { hasActiveSubscription: true, streamPoints: updatedSp };
    }),
});
