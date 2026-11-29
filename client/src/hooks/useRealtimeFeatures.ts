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

import { useEffect } from 'react';
import { trpc } from '@/lib/trpc';

/**
 * Hook for accessing real-time trending content
 */
export function useTrendingContent(limit: number = 10) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.trending.useQuery(
    { limit },
    { refetchInterval: 5 * 60 * 1000 } // Refetch every 5 minutes
  );

  return { trending: data, isLoading, error, refetch };
}

/**
 * Hook for accessing real-time leaderboard
 */
export function useLeaderboard(limit: number = 10) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.leaderboard.useQuery(
    { limit },
    { refetchInterval: 5 * 60 * 1000 } // Refetch every 5 minutes
  );

  const refreshLeaderboard = trpc.realtimeFeatures.refreshLeaderboard.useMutation({
    onSuccess: () => refetch(),
  });

  return {
    leaderboard: data,
    isLoading,
    error,
    refetch,
    refresh: () => refreshLeaderboard.mutate({ limit }),
  };
}

/**
 * Hook for accessing active users
 */
export function useActiveUsers(limit: number = 10) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.activeUsers.useQuery(
    { limit },
    { refetchInterval: 60 * 1000 } // Refetch every 1 minute
  );

  return { activeUsers: data, isLoading, error, refetch };
}

/**
 * Hook for accessing user activity feed
 */
export function useUserActivity(limit: number = 20) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.userActivity.useQuery(
    { limit },
    { refetchInterval: 60 * 1000 } // Refetch every 1 minute
  );

  return { activity: data, isLoading, error, refetch };
}

/**
 * Hook for accessing user statistics
 */
export function useUserStats() {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.userStats.useQuery(
    undefined,
    { refetchInterval: 5 * 60 * 1000 } // Refetch every 5 minutes
  );

  const refreshStats = trpc.realtimeFeatures.refreshUserStats.useMutation({
    onSuccess: () => refetch(),
  });

  return {
    stats: data,
    isLoading,
    error,
    refetch,
    refresh: () => refreshStats.mutate(),
  };
}

/**
 * Hook for accessing user tasks
 */
export function useUserTasks() {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.userTasks.useQuery(
    undefined,
    { refetchInterval: 2 * 60 * 1000 } // Refetch every 2 minutes
  );

  return { tasks: data, isLoading, error, refetch };
}

/**
 * Hook for accessing user achievements
 */
export function useUserAchievements() {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.userAchievements.useQuery(
    undefined,
    { refetchInterval: 10 * 60 * 1000 } // Refetch every 10 minutes
  );

  return { achievements: data, isLoading, error, refetch };
}

/**
 * Hook for accessing search suggestions
 */
export function useSearchSuggestions(query: string, limit: number = 10) {
  const { data, isLoading, error } = trpc.realtimeFeatures.searchSuggestions.useQuery(
    { query, limit },
    { enabled: query.length >= 2 }
  );

  return { suggestions: data, isLoading, error };
}

/**
 * Hook for accessing notifications
 */
export function useNotifications(limit: number = 20) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.notifications.useQuery(
    { limit },
    { refetchInterval: 30 * 1000 } // Refetch every 30 seconds
  );

  return { notifications: data, isLoading, error, refetch };
}

/**
 * Hook for accessing subscription status
 */
export function useSubscriptionStatus() {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.subscriptionStatus.useQuery(
    undefined,
    { refetchInterval: 10 * 60 * 1000 } // Refetch every 10 minutes
  );

  const refreshStatus = trpc.realtimeFeatures.refreshSubscriptionStatus.useMutation({
    onSuccess: () => refetch(),
  });

  return {
    subscription: data,
    isLoading,
    error,
    refetch,
    refresh: () => refreshStatus.mutate(),
  };
}

/**
 * Hook for accessing payment history
 */
export function usePaymentHistory(limit: number = 10) {
  const { data, isLoading, error, refetch } = trpc.realtimeFeatures.paymentHistory.useQuery(
    { limit },
    { refetchInterval: 10 * 60 * 1000 } // Refetch every 10 minutes
  );

  return { payments: data, isLoading, error, refetch };
}

/**
 * Hook for clearing cache
 */
export function useClearCache() {
  const clearCacheMutation = trpc.realtimeFeatures.clearCache.useMutation();

  const clearCache = (key?: string) => {
    clearCacheMutation.mutate({ key });
  };

  return { clearCache, isClearing: clearCacheMutation.isPending };
}

/**
 * Hook for refreshing trending content
 */
export function useRefreshTrending(limit: number = 10) {
  const refreshMutation = trpc.realtimeFeatures.refreshTrending.useMutation();

  const refresh = () => {
    refreshMutation.mutate({ limit });
  };

  return {
    refresh,
    isRefreshing: refreshMutation.isPending,
    data: refreshMutation.data,
  };
}
