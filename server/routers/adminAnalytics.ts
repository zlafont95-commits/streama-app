/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { and, count, desc, eq, gte, sum } from 'drizzle-orm';
import { adminProcedure, router } from '../_core/trpc';
import {
  getActivePaidTierAccountCountDb,
  getPaymentCountByStatusDb,
  getRevenueByTierDb,
  getSubscriptionDistributionDb,
  getTotalRevenueDb,
} from '../db/paymentDb';
import { getLeaderboardDb } from '../db/engagementDb';
import { getDb } from '../db';
import { payments, users } from '../../drizzle/schema';

function countFromDistribution(distribution: Record<string, number>) {
  return Object.values(distribution).reduce((total, value) => total + value, 0);
}

function numberValue(value: unknown) {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Server-side administrator analytics derived from persisted Streama records only. */
export const adminAnalyticsRouter = router({
  listUsers: adminProcedure
    .input(z.object({ limit: z.number().int().min(1).max(50).default(25) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'User inventory is unavailable' });

      const records = await db
        .select({ id: users.id, name: users.name, role: users.role, createdAt: users.createdAt, lastSignedIn: users.lastSignedIn })
        .from(users)
        .orderBy(desc(users.lastSignedIn))
        .limit(input.limit);

      return { users: records };
    }),

  getDashboardOverview: adminProcedure.query(async () => {
    try {
      const [totalRevenue, activePaidTierAccounts, paymentStats, distribution] = await Promise.all([
        getTotalRevenueDb(),
        getActivePaidTierAccountCountDb(),
        getPaymentCountByStatusDb(),
        getSubscriptionDistributionDb(),
      ]);

      return {
        success: true,
        metrics: {
          totalCompletedRevenueMinor: totalRevenue,
          activePaidTierAccounts,
          paymentStats,
          subscriptionDistribution: distribution,
          completedPayments: paymentStats.completed || 0,
          failedPayments: paymentStats.failed || 0,
          pendingPayments: paymentStats.pending || 0,
        },
      };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch dashboard overview' });
    }
  }),

  getRevenueAnalytics: adminProcedure.query(async () => {
    try {
      const [totalRevenue, revenueByTier] = await Promise.all([getTotalRevenueDb(), getRevenueByTierDb()]);
      return {
        success: true,
        analytics: {
          totalCompletedRevenueMinor: totalRevenue,
          revenueByTierMinor: revenueByTier,
        },
      };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch revenue analytics' });
    }
  }),

  getSubscriptionAnalytics: adminProcedure.query(async () => {
    try {
      const [distribution, activePaidTierAccounts] = await Promise.all([
        getSubscriptionDistributionDb(),
        getActivePaidTierAccountCountDb(),
      ]);
      const registeredAccounts = countFromDistribution(distribution);

      return {
        success: true,
        analytics: {
          distribution,
          activePaidTierAccounts,
          registeredAccounts,
          paidTierAccountShare: registeredAccounts > 0 ? (activePaidTierAccounts / registeredAccounts) * 100 : 0,
          tierBreakdown: Object.entries(distribution).map(([tier, accountCount]) => ({
            tier,
            accountCount,
            registeredAccountShare: registeredAccounts > 0 ? (accountCount / registeredAccounts) * 100 : 0,
          })),
        },
      };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch subscription analytics' });
    }
  }),

  getEngagementAnalytics: adminProcedure.query(async () => {
    try {
      const rankedUsers = await getLeaderboardDb(100, 0);
      const samplePointsTotal = rankedUsers.reduce((total, user) => total + (user.points || 0), 0);
      const highestRankedPoints = rankedUsers[0]?.points || 0;

      return {
        success: true,
        analytics: {
          rankedUserSampleSize: rankedUsers.length,
          samplePointsTotal,
          averagePointsPerRankedUser: rankedUsers.length > 0 ? samplePointsTotal / rankedUsers.length : 0,
          highestRankedPoints,
          topUsers: rankedUsers.slice(0, 10),
        },
      };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch engagement analytics' });
    }
  }),

  getPaymentTrends: adminProcedure
    .input(z.object({ days: z.number().int().min(1).max(366).default(30) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Payment analytics are unavailable' });

      const reportingWindowEnd = new Date();
      const reportingWindowStart = new Date(reportingWindowEnd);
      reportingWindowStart.setDate(reportingWindowStart.getDate() - input.days);

      try {
        const statusRows = await db
          .select({ status: payments.status, paymentCount: count(payments.id), amountMinor: sum(payments.amount) })
          .from(payments)
          .where(gte(payments.createdAt, reportingWindowStart))
          .groupBy(payments.status);

        const paymentBreakdown = Object.fromEntries(statusRows.map(row => [row.status, numberValue(row.paymentCount)]));
        const completedPayments = paymentBreakdown.completed || 0;
        const failedPayments = paymentBreakdown.failed || 0;
        const completedRevenueMinor = numberValue(statusRows.find(row => row.status === 'completed')?.amountMinor);
        const attemptedPayments = completedPayments + failedPayments;

        return {
          success: true,
          trends: {
            reportingWindow: { days: input.days, start: reportingWindowStart, end: reportingWindowEnd },
            totalPaymentRecords: Object.values(paymentBreakdown).reduce((total, value) => total + value, 0),
            completedPayments,
            failedPayments,
            paymentSuccessRate: attemptedPayments > 0 ? (completedPayments / attemptedPayments) * 100 : 0,
            completedRevenueMinor,
            averageDailyCompletedRevenueMinor: completedRevenueMinor / input.days,
            paymentBreakdown,
          },
        };
      } catch {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch payment trends' });
      }
    }),

  getPlatformHealth: adminProcedure.query(async () => {
    try {
      const [activePaidTierAccounts, paymentStats, distribution] = await Promise.all([
        getActivePaidTierAccountCountDb(),
        getPaymentCountByStatusDb(),
        getSubscriptionDistributionDb(),
      ]);
      const registeredAccounts = countFromDistribution(distribution);
      const completedPayments = paymentStats.completed || 0;
      const failedPayments = paymentStats.failed || 0;
      const attemptedPayments = completedPayments + failedPayments;

      return {
        success: true,
        health: {
          checkedAt: new Date(),
          databaseMetricsAvailable: true,
          operationalMonitoringConfigured: false,
          operationalMonitoringMessage: 'Uptime and service-health telemetry are not configured for this deployment.',
          registeredAccounts,
          activePaidTierAccounts,
          paymentSuccessRate: attemptedPayments > 0 ? (completedPayments / attemptedPayments) * 100 : 0,
        },
      };
    } catch {
      throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch platform health metrics' });
    }
  }),
});
