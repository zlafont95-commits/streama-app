/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is prohibited
 * without explicit written permission from Zachary Lafontaine.
 *
 * For licensing inquiries, contact: zlafont95@gmail.com
 * Last Updated: August 16, 2026
 */

import { protectedProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { dailyEngagementMetrics, pointsTransactions, userAnalytics } from "../../drizzle/schema";
import { and, eq, gte, lte } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

const analyticsDateRange = z
  .object({
    startDate: z.string().date(),
    endDate: z.string().date(),
  })
  .refine(({ startDate, endDate }) => startDate <= endDate, {
    message: "The reporting start date must not be after the end date.",
    path: ["endDate"],
  });

/**
 * Account analytics reads only records produced by verified server-side activity paths.
 * This router does not synthesize zero-value analytics, accept client-reported activity,
 * expose cross-account comparisons, or disclose other users' analytics.
 */
export const analyticsRouter = router({
  getAnalytics: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Account analytics are unavailable" });

    const analytics = await db
      .select()
      .from(userAnalytics)
      .where(eq(userAnalytics.userId, ctx.user.id))
      .limit(1);

    return analytics[0] ?? null;
  }),

  getDailyMetrics: protectedProcedure.input(analyticsDateRange).query(async ({ ctx, input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Daily engagement metrics are unavailable" });

    return db
      .select()
      .from(dailyEngagementMetrics)
      .where(
        and(
          eq(dailyEngagementMetrics.userId, ctx.user.id),
          gte(dailyEngagementMetrics.date, input.startDate),
          lte(dailyEngagementMetrics.date, input.endDate)
        )
      )
      .orderBy(dailyEngagementMetrics.date);
  }),

  getPointsBreakdown: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Points activity is unavailable" });

    const transactions = await db
      .select()
      .from(pointsTransactions)
      .where(eq(pointsTransactions.userId, ctx.user.id));

    const breakdown = new Map<string, { count: number; total: number }>();
    for (const transaction of transactions) {
      const current = breakdown.get(transaction.source) || { count: 0, total: 0 };
      current.count += 1;
      current.total += transaction.amount;
      breakdown.set(transaction.source, current);
    }

    return Object.fromEntries(breakdown);
  }),

  getEngagementTrends: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Engagement trends are unavailable" });

    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const metrics = await db
      .select()
      .from(dailyEngagementMetrics)
      .where(
        and(
          eq(dailyEngagementMetrics.userId, ctx.user.id),
          gte(dailyEngagementMetrics.date, sevenDaysAgo.toISOString().split("T")[0]),
          lte(dailyEngagementMetrics.date, today.toISOString().split("T")[0])
        )
      )
      .orderBy(dailyEngagementMetrics.date);

    const totalSessionDuration = metrics.reduce((total, metric) => total + (metric.totalSessionDuration || 0), 0);
    const totalSessionCount = metrics.reduce((total, metric) => total + (metric.sessionCount || 0), 0);

    return {
      data: metrics,
      summary: {
        totalSongsStreamed: metrics.reduce((total, metric) => total + (metric.songsStreamed || 0), 0),
        totalVideosWatched: metrics.reduce((total, metric) => total + (metric.videosWatched || 0), 0),
        totalPodcastsListened: metrics.reduce((total, metric) => total + (metric.podcastsListened || 0), 0),
        totalPointsEarned: metrics.reduce((total, metric) => total + (metric.pointsEarned || 0), 0),
        totalSessionCount,
        averageSessionDuration: totalSessionCount > 0 ? totalSessionDuration / totalSessionCount : 0,
      },
    };
  }),
});
