/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { publicProcedure, router } from "../_core/trpc";

/**
 * Commercial and creator video playback are unavailable through this legacy route until
 * Streama has verified creator-media ingestion, authorization, entitlement checks, durable
 * delivery, moderation, and persisted engagement accounting.
 */
export const videoStreamingRouter = router({
  status: publicProcedure.query(() => ({
    available: false,
    message: "Video streaming is unavailable until Streama activates verified creator-media delivery and server-side authorization.",
  })),
});

export type VideoStreamingRouter = typeof videoStreamingRouter;
