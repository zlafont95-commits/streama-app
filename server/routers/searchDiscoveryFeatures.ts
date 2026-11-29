/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Licensed catalog search, recommendations, trends, and editorial collections
 * require a contracted catalog provider or reviewed persisted source. They are
 * intentionally unavailable rather than synthesizing catalog results.
 */
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";

const unavailable = () => ({
  success: false,
  available: false,
  reason: "Licensed catalog discovery is not configured.",
} as const);

export const searchDiscoveryFeaturesRouter = router({
  advancedSearch: publicProcedure.input(z.unknown()).query(unavailable),
  getRecommendations: protectedProcedure.input(z.unknown()).query(unavailable),
  getTrending: publicProcedure.input(z.unknown()).query(unavailable),
  getByGenre: publicProcedure.input(z.unknown()).query(unavailable),
  getSearchSuggestions: publicProcedure.input(z.unknown()).query(unavailable),
  getCuratedCollections: publicProcedure.input(z.unknown()).query(unavailable),
  getNewReleases: publicProcedure.input(z.unknown()).query(unavailable),
});
