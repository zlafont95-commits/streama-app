/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { getPointsTransactionsDb, getRedemptionHistoryDb, getUserPointsDb, getUserRankDb } from "../db/engagementDb";

/**
 * Read-only account points reporting. Reward writes, transfers, and redemptions must run
 * through verified server-side event and fulfillment systems, never browser-controlled input.
 */
export const engagementFeaturesRouter = router({
  getUserPoints: protectedProcedure.query(async ({ ctx }) => {
    try {
      return { success: true, ...(await getUserPointsDb(ctx.user.id)) };
    } catch {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch user points" });
    }
  }),

  getPointsTransactions: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(50), offset: z.number().int().nonnegative().default(0) }))
    .query(async ({ input, ctx }) => {
      try {
        const transactions = await getPointsTransactionsDb(ctx.user.id, input.limit, input.offset);
        return { success: true, transactions, total: transactions.length };
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch points transactions" });
      }
    }),

  getUserRank: protectedProcedure.query(async ({ ctx }) => {
    try {
      return { success: true, ...(await getUserRankDb(ctx.user.id)) };
    } catch {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch user rank" });
    }
  }),

  getRedemptionHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(50), offset: z.number().int().nonnegative().default(0) }))
    .query(async ({ input, ctx }) => {
      try {
        const history = await getRedemptionHistoryDb(ctx.user.id, input.limit, input.offset);
        return { success: true, history, total: history.length };
      } catch {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch redemption history" });
      }
    }),

  getLeaderboard: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(20), offset: z.number().int().nonnegative().default(0) }))
    .query(async () => ({
      success: true,
      available: false,
      leaderboard: [],
      message: "Points leaderboards are unavailable until Streama implements consented visibility and safe public profile projections.",
    })),
});
