/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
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

const unavailableSearch = (message: string) => ({
  available: false,
  provider: null,
  resultCount: 0,
  results: [],
  message,
});

/**
 * Search requires a provider-approved external search integration. Streama intentionally
 * returns no synthetic results until a configured provider is available.
 */
export const webSearchRouter = router({
  searchContent: protectedProcedure
    .input(z.object({ query: z.string().min(1).max(500), type: z.enum(["music", "artist", "playlist", "general"]).default("general"), limit: z.number().int().min(1).max(20).default(10) }))
    .query(async ({ input }) => ({
      ...unavailableSearch("Content search is unavailable until a verified search provider is configured."),
      query: input.query,
      type: input.type,
    })),

  searchTrending: protectedProcedure
    .input(z.object({ category: z.enum(["music", "videos", "podcasts", "all"]).default("all"), limit: z.number().int().min(1).max(20).default(10) }))
    .query(async ({ input }) => ({
      ...unavailableSearch("Trending search is unavailable until a verified search provider is configured."),
      category: input.category,
    })),

  searchArtists: protectedProcedure
    .input(z.object({ query: z.string().min(1).max(500), limit: z.number().int().min(1).max(20).default(10) }))
    .query(async ({ input }) => ({
      ...unavailableSearch("Artist search is unavailable until a verified search provider is configured."),
      query: input.query,
    })),

  searchPlaylists: protectedProcedure
    .input(z.object({ query: z.string().min(1).max(500), limit: z.number().int().min(1).max(20).default(10) }))
    .query(async ({ input }) => ({
      ...unavailableSearch("Playlist search is unavailable until a verified search provider is configured."),
      query: input.query,
    })),

  getAppUsageStats: protectedProcedure
    .input(z.object({ timeRange: z.enum(["24h", "7d", "30d"]).default("7d") }))
    .query(async ({ input }) => ({ timeRange: input.timeRange, available: false, message: "Usage analytics is not configured." })),

  getEngagementMetrics: protectedProcedure
    .input(z.object({ timeRange: z.enum(["24h", "7d", "30d"]).default("7d") }))
    .query(async ({ input }) => ({ timeRange: input.timeRange, available: false, message: "Engagement analytics is not configured." })),

  getRevenueMetrics: protectedProcedure
    .input(z.object({ timeRange: z.enum(["24h", "7d", "30d"]).default("7d") }))
    .query(async ({ input }) => ({ timeRange: input.timeRange, available: false, message: "Revenue analytics is not configured." })),

  searchCustomerFeedback: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(20).default(10) }))
    .query(async () => ({ resultCount: 0, feedback: [], available: false, message: "No verified customer-feedback source is configured." })),
});
