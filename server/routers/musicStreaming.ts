/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is prohibited
 * without explicit written permission from Zachary Lafontaine.
 */

import { publicProcedure, router } from "../_core/trpc";

/**
 * Commercial catalog and playback are unavailable until Streama has a written content
 * license, provider credentials, entitlement checks, and a server-side delivery path.
 * This route intentionally returns no tracks, artists, albums, playback state, or metrics.
 */
export const musicStreamingRouter = router({
  status: publicProcedure.query(() => ({
    available: false,
    message: "Music streaming is unavailable until Streama activates a licensed catalog provider and server-side playback delivery.",
  })),
});

export type MusicStreamingRouter = typeof musicStreamingRouter;
