/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 *
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires explicit written
 *   permission from Zachary Lafontaine, an agreed-upon payment, and a signed licensing agreement.
 *
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 *
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine
 * shall not be liable for any damages arising from the use or inability to use this software.
 *
 * For licensing inquiries, contact: zlafont95@gmail.com
 *
 * Last Updated: August 16, 2026
 */

import { adminProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { getDb } from "../db";
import { payments, users } from "../../drizzle/schema";
import { and, count, eq, gte, lte, sum } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

const DEFAULT_ANALYTICS_WINDOW_DAYS = 30;
const DEFAULT_PRODUCT_CATEGORY = "unclassified";

function toFiniteNumber(value: unknown): number {
  const numberValue = typeof value === "number" ? value : Number(value);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function resolveDateRange(startDate?: string, endDate?: string) {
  const start = startDate
    ? new Date(startDate)
    : new Date(Date.now() - DEFAULT_ANALYTICS_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  const end = endDate ? new Date(endDate) : new Date();

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Provide a valid reporting date range.",
    });
  }

  return { start, end };
}

function readProductCategory(metadata: string | null): string {
  if (!metadata) return DEFAULT_PRODUCT_CATEGORY;

  try {
    const parsed: unknown = JSON.parse(metadata);
    if (
      parsed &&
      typeof parsed === "object" &&
      "productType" in parsed &&
      typeof parsed.productType === "string" &&
      parsed.productType.trim().length > 0
    ) {
      return parsed.productType.trim();
    }
  } catch {
    // Unparseable provider metadata must not be guessed or displayed as a product.
  }

  return DEFAULT_PRODUCT_CATEGORY;
}

const dateRangeInput = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const paymentAnalyticsRouter = router({
  /** Get completed, pending, and failed payment aggregates for a reporting window. */
  getRevenueOverview: adminProcedure.input(dateRangeInput).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { start, end } = resolveDateRange(input.startDate, input.endDate);

    try {
      const completedPayments = await db
        .select({
          totalRevenue: sum(payments.amount),
          totalTransactions: count(payments.id),
        })
        .from(payments)
        .where(and(eq(payments.status, "completed"), gte(payments.createdAt, start), lte(payments.createdAt, end)));

      const pendingPayments = await db
        .select({ count: count(payments.id) })
        .from(payments)
        .where(and(eq(payments.status, "pending"), gte(payments.createdAt, start), lte(payments.createdAt, end)));

      const failedPayments = await db
        .select({ count: count(payments.id) })
        .from(payments)
        .where(and(eq(payments.status, "failed"), gte(payments.createdAt, start), lte(payments.createdAt, end)));

      const totalRevenue = toFiniteNumber(completedPayments[0]?.totalRevenue);
      const totalTransactions = toFiniteNumber(completedPayments[0]?.totalTransactions);
      const failedCount = toFiniteNumber(failedPayments[0]?.count);
      const averageOrderValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0;

      return {
        totalRevenue: totalRevenue / 100,
        totalTransactions,
        averageOrderValue: averageOrderValue / 100,
        pendingCount: toFiniteNumber(pendingPayments[0]?.count),
        failedCount,
        successRate: totalTransactions > 0 ? (totalTransactions / (totalTransactions + failedCount)) * 100 : 0,
      };
    } catch (error) {
      console.error("[Payment Analytics] Revenue overview failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get revenue overview" });
    }
  }),

  /** Group completed revenue by real provider metadata stored with each payment. */
  getRevenueByProductType: adminProcedure.input(dateRangeInput).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { start, end } = resolveDateRange(input.startDate, input.endDate);

    try {
      const allPayments = await db
        .select({ metadata: payments.metadata, amount: payments.amount })
        .from(payments)
        .where(and(eq(payments.status, "completed"), gte(payments.createdAt, start), lte(payments.createdAt, end)));

      const breakdown: Record<string, { revenue: number; count: number }> = {};
      for (const payment of allPayments) {
        const productType = readProductCategory(payment.metadata);
        breakdown[productType] ??= { revenue: 0, count: 0 };
        breakdown[productType].revenue += payment.amount / 100;
        breakdown[productType].count += 1;
      }

      return breakdown;
    } catch (error) {
      console.error("[Payment Analytics] Revenue by product type failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get revenue by product type" });
    }
  }),

  /** Return user conversion values derived from persisted users and completed payments. */
  getConversionMetrics: adminProcedure.input(dateRangeInput).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { start, end } = resolveDateRange(input.startDate, input.endDate);

    try {
      const totalUsers = await db.select({ count: count(users.id) }).from(users);
      const purchasingUsers = await db
        .select({ userId: payments.userId, transactionCount: count(payments.id) })
        .from(payments)
        .where(and(eq(payments.status, "completed"), gte(payments.createdAt, start), lte(payments.createdAt, end)))
        .groupBy(payments.userId);
      const subscribedUsers = await db
        .select({ count: count(users.id) })
        .from(users)
        .where(and(eq(users.subscriptionStatus, "active"), gte(users.subscriptionExpiresAt, new Date())));

      const totalUserCount = toFiniteNumber(totalUsers[0]?.count);
      const purchasingUserCount = purchasingUsers.length;
      const subscribedUserCount = toFiniteNumber(subscribedUsers[0]?.count);
      const repeatPurchasingUsers = purchasingUsers.filter(user => toFiniteNumber(user.transactionCount) > 1).length;

      return {
        totalUsers: totalUserCount,
        purchasingUsers: purchasingUserCount,
        subscribedUsers: subscribedUserCount,
        purchaseConversionRate: totalUserCount > 0 ? (purchasingUserCount / totalUserCount) * 100 : 0,
        subscriptionConversionRate: totalUserCount > 0 ? (subscribedUserCount / totalUserCount) * 100 : 0,
        repeatPurchasingUsers,
        repeatPurchaseRate: purchasingUserCount > 0 ? (repeatPurchasingUsers / purchasingUserCount) * 100 : 0,
      };
    } catch (error) {
      console.error("[Payment Analytics] Conversion metrics failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get conversion metrics" });
    }
  }),

  /** Return a zero-filled, completed-revenue trend for the requested number of days. */
  getDailyRevenueTrend: adminProcedure
    .input(z.object({ days: z.number().int().min(1).max(366).default(DEFAULT_ANALYTICS_WINDOW_DAYS) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      try {
        const trend: Record<string, number> = {};
        for (let i = input.days - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          trend[date.toISOString().split("T")[0]] = 0;
        }

        const startDate = new Date();
        startDate.setDate(startDate.getDate() - input.days);
        const dailyPayments = await db
          .select({ amount: payments.amount, createdAt: payments.createdAt })
          .from(payments)
          .where(and(eq(payments.status, "completed"), gte(payments.createdAt, startDate)));

        for (const payment of dailyPayments) {
          const date = new Date(payment.createdAt).toISOString().split("T")[0];
          if (date in trend) trend[date] += payment.amount / 100;
        }

        return Object.entries(trend).map(([date, revenue]) => ({ date, revenue: Number(revenue.toFixed(2)) }));
      } catch (error) {
        console.error("[Payment Analytics] Daily revenue trend failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get daily revenue trend" });
      }
    }),

  /** Return actual product category totals ordered by recognised revenue. */
  getTopProducts: adminProcedure
    .input(dateRangeInput.extend({ limit: z.number().int().min(1).max(100).default(5) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      const { start, end } = resolveDateRange(input.startDate, input.endDate);
      try {
        const allPayments = await db
          .select({ metadata: payments.metadata, amount: payments.amount })
          .from(payments)
          .where(and(eq(payments.status, "completed"), gte(payments.createdAt, start), lte(payments.createdAt, end)));

        const productStats: Record<string, { revenue: number; count: number }> = {};
        for (const payment of allPayments) {
          const productName = readProductCategory(payment.metadata);
          productStats[productName] ??= { revenue: 0, count: 0 };
          productStats[productName].revenue += payment.amount / 100;
          productStats[productName].count += 1;
        }

        return Object.entries(productStats)
          .map(([name, stats]) => ({ name, revenue: Number(stats.revenue.toFixed(2)), count: stats.count }))
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, input.limit);
      } catch (error) {
        console.error("[Payment Analytics] Top products failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get top products" });
      }
    }),

  /** Group completed payment revenue by its persisted provider method. */
  getPaymentMethodDistribution: adminProcedure.input(dateRangeInput).query(async ({ input }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

    const { start, end } = resolveDateRange(input.startDate, input.endDate);
    try {
      const methodStats = await db
        .select({ method: payments.paymentMethod, count: count(payments.id), revenue: sum(payments.amount) })
        .from(payments)
        .where(and(eq(payments.status, "completed"), gte(payments.createdAt, start), lte(payments.createdAt, end)))
        .groupBy(payments.paymentMethod);

      return methodStats.map(stat => ({
        method: stat.method || "unknown",
        count: toFiniteNumber(stat.count),
        revenue: toFiniteNumber(stat.revenue) / 100,
      }));
    } catch (error) {
      console.error("[Payment Analytics] Payment method distribution failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get payment method distribution" });
    }
  }),

  /** Return the top accounts by completed-payment total without exposing payment instruments. */
  getCustomerLifetimeValue: adminProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(10) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      try {
        const userPayments = await db
          .select({
            userId: payments.userId,
            totalSpent: sum(payments.amount),
            transactionCount: count(payments.id),
          })
          .from(payments)
          .where(eq(payments.status, "completed"))
          .groupBy(payments.userId);

        return userPayments
          .map(user => ({
            userId: user.userId,
            totalSpent: toFiniteNumber(user.totalSpent) / 100,
            transactionCount: toFiniteNumber(user.transactionCount),
          }))
          .sort((a, b) => b.totalSpent - a.totalSpent)
          .slice(0, input.limit);
      } catch (error) {
        console.error("[Payment Analytics] Customer lifetime value failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to get customer lifetime value" });
      }
    }),
});
