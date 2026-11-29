/*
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
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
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
 * Last Updated: April 18, 2026
 */

import { z } from "zod";
import { router, publicProcedure, protectedProcedure, adminProcedure } from "../_core/trpc";
import {
  getTrendingContent,
  getUserActivityFeed,
  getUserStatistics,
  getUserTaskProgress,
  getUserAchievements,
  getSearchSuggestions,
  getUserNotifications,
  getPlaylistData,
  getSubscriptionStatus,
  getPaymentHistory,
  realtimeCache,
  generateCacheKey,
} from "../services/realtimeDataProvider";

const unavailablePublicPresence = (message: string) => ({
  available: false,
  entries: [],
  message,
});

export const realtimeFeaturesRouter = router({
  /**
   * CORE FEATURES - Real-time trending and discovery
   */
  trending: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      const cacheKey = generateCacheKey('trending', input.limit);
      const cached = realtimeCache.get(cacheKey);
      if (cached) return cached;

      const data = await getTrendingContent(input.limit);
      realtimeCache.set(cacheKey, data, 300); // 5 minute cache
      return data;
    }),

  /**
   * SOCIAL FEATURES - Real-time leaderboards and activity
   */
  leaderboard: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async () => unavailablePublicPresence("Public leaderboards are unavailable until Streama implements a consented visibility policy and safe profile projection.")),

  activeUsers: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async () => unavailablePublicPresence("Public presence is unavailable until Streama implements user-controlled presence visibility.")),

  /**
   * USER FEATURES - Real-time user data
   */
  userActivity: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const cacheKey = generateCacheKey('userActivity', ctx.user.id, input.limit);
      const cached = realtimeCache.get(cacheKey);
      if (cached) return cached;

      const data = await getUserActivityFeed(ctx.user.id, input.limit);
      realtimeCache.set(cacheKey, data, 60); // 1 minute cache
      return data;
    }),

  userStats: protectedProcedure.query(async ({ ctx }) => {
    const cacheKey = generateCacheKey('userStats', ctx.user.id);
    const cached = realtimeCache.get(cacheKey);
    if (cached) return cached;

    const data = await getUserStatistics(ctx.user.id);
    realtimeCache.set(cacheKey, data, 300); // 5 minute cache
    return data;
  }),

  userTasks: protectedProcedure.query(async ({ ctx }) => {
    const cacheKey = generateCacheKey('userTasks', ctx.user.id);
    const cached = realtimeCache.get(cacheKey);
    if (cached) return cached;

    const data = await getUserTaskProgress(ctx.user.id);
    realtimeCache.set(cacheKey, data, 120); // 2 minute cache
    return data;
  }),

  userAchievements: protectedProcedure.query(async ({ ctx }) => {
    const cacheKey = generateCacheKey('userAchievements', ctx.user.id);
    const cached = realtimeCache.get(cacheKey);
    if (cached) return cached;

    const data = await getUserAchievements(ctx.user.id);
    realtimeCache.set(cacheKey, data, 600); // 10 minute cache
    return data;
  }),

  /**
   * SEARCH FEATURES - Real-time search suggestions
   */
  searchSuggestions: publicProcedure
    .input(z.object({ query: z.string(), limit: z.number().default(10) }))
    .query(async ({ input }) => {
      if (input.query.length < 2) return [];

      const cacheKey = generateCacheKey('searchSuggestions', input.query, input.limit);
      const cached = realtimeCache.get(cacheKey);
      if (cached) return cached;

      const data = await getSearchSuggestions(input.query, input.limit);
      realtimeCache.set(cacheKey, data, 300); // 5 minute cache
      return data;
    }),

  /**
   * NOTIFICATION FEATURES - Real-time notifications
   */
  notifications: protectedProcedure
    .input(z.object({ limit: z.number().default(20) }))
    .query(async ({ ctx, input }) => {
      const cacheKey = generateCacheKey('notifications', ctx.user.id, input.limit);
      const cached = realtimeCache.get(cacheKey);
      if (cached) return cached;

      const data = await getUserNotifications(ctx.user.id, input.limit);
      realtimeCache.set(cacheKey, data, 30); // 30 second cache
      return data;
    }),

  /**
   * SUBSCRIPTION FEATURES - Real-time subscription status
   */
  subscriptionStatus: protectedProcedure.query(async ({ ctx }) => {
    const cacheKey = generateCacheKey('subscriptionStatus', ctx.user.id);
    const cached = realtimeCache.get(cacheKey);
    if (cached) return cached;

    const data = await getSubscriptionStatus(ctx.user.id);
    realtimeCache.set(cacheKey, data, 600); // 10 minute cache
    return data;
  }),

  /**
   * PAYMENT FEATURES - Real-time payment history
   */
  paymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ ctx, input }) => {
      const cacheKey = generateCacheKey('paymentHistory', ctx.user.id, input.limit);
      const cached = realtimeCache.get(cacheKey);
      if (cached) return cached;

      const data = await getPaymentHistory(ctx.user.id, input.limit);
      realtimeCache.set(cacheKey, data, 600); // 10 minute cache
      return data;
    }),

  /**
   * CACHE MANAGEMENT
   */
  clearCache: adminProcedure
    .input(z.object({ key: z.string().optional() }))
    .mutation(({ input }) => {
      if (input.key) {
        realtimeCache.delete(input.key);
      } else {
        realtimeCache.clear();
      }
      return { success: true };
    }),

  /**
   * REFRESH DATA - Force refresh specific data
   */
  refreshTrending: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .mutation(async ({ input }) => {
      const cacheKey = generateCacheKey('trending', input.limit);
      realtimeCache.delete(cacheKey);
      const data = await getTrendingContent(input.limit);
      realtimeCache.set(cacheKey, data, 300);
      return data;
    }),

  refreshLeaderboard: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .mutation(async () => unavailablePublicPresence("Public leaderboards are unavailable until Streama implements a consented visibility policy and safe profile projection.")),

  refreshUserStats: protectedProcedure.mutation(async ({ ctx }) => {
    const cacheKey = generateCacheKey('userStats', ctx.user.id);
    realtimeCache.delete(cacheKey);
    const data = await getUserStatistics(ctx.user.id);
    realtimeCache.set(cacheKey, data, 300);
    return data;
  }),

  refreshSubscriptionStatus: protectedProcedure.mutation(async ({ ctx }) => {
    const cacheKey = generateCacheKey('subscriptionStatus', ctx.user.id);
    realtimeCache.delete(cacheKey);
    const data = await getSubscriptionStatus(ctx.user.id);
    realtimeCache.set(cacheKey, data, 600);
    return data;
  }),
});
