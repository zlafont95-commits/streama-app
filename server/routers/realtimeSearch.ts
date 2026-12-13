/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Realtime multi-provider search is unavailable until Streama has licensed provider
 * credentials and a durable, privacy-reviewed search-history implementation.
 */

import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";

const unavailableMessage = "Realtime provider search is unavailable until licensed provider integrations are configured.";

const searchQuerySchema = z.object({
  query: z.string().min(1).max(100),
  type: z.enum(["track", "artist", "album", "playlist", "podcast", "video", "user"]).optional(),
  limit: z.number().min(1).max(50).default(20),
  offset: z.number().min(0).default(0),
  filters: z.record(z.string(), z.unknown()).optional(),
});

export const realtimeSearchRouter = router({
  search: publicProcedure.input(searchQuerySchema).query(({ input }) => ({
    available: false,
    message: unavailableMessage,
    query: input.query,
    results: [],
    total: 0,
  })),

  suggestions: publicProcedure
    .input(z.object({ query: z.string().min(1).max(100), limit: z.number().min(1).max(20).default(10) }).optional())
    .query(() => ({ available: false, message: unavailableMessage, suggestions: [] })),

  trending: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
    .query(() => ({ available: false, message: unavailableMessage, trending: [] })),

  history: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(50).default(10) }).optional())
    .query(() => ({
      available: false,
      message: "Search history is unavailable until it is persisted under a privacy-reviewed retention policy.",
      history: [],
    })),

  clearHistory: protectedProcedure.input(z.void().optional()).mutation(() => ({
    available: false,
    success: false,
    message: "Search history is unavailable because no persisted history is retained.",
  })),

  stats: publicProcedure.input(z.void().optional()).query(() => ({
    available: false,
    message: unavailableMessage,
    cacheSize: 0,
    cachedSearches: 0,
  })),
});
