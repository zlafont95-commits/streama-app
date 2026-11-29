/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { publicProcedure, router } from "../_core/trpc";

/**
 * Licensed catalog discovery, personalization, recommendations, charts, genres, moods,
 * trends, and home feeds are unavailable until Streama has authoritative source records,
 * content rights, privacy-reviewed personalization, and durable ranking infrastructure.
 */
export const searchDiscoveryRouter = router({
  status: publicProcedure.query(() => ({
    available: false,
    message: "Discovery, recommendations, trends, genres, moods, and personalized feeds are unavailable until Streama activates licensed content sources and privacy-reviewed ranking systems.",
  })),
});

export type SearchDiscoveryRouter = typeof searchDiscoveryRouter;
