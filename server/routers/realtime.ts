/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { protectedProcedure, router } from "../_core/trpc";

/**
 * Conversation, public presence, activity-feed, and realtime notification delivery are
 * unavailable through this legacy route. Streama uses separate persisted account-only
 * notification reads and authenticated websocket infrastructure where implemented.
 */
export const realtimeRouter = router({
  status: protectedProcedure.query(() => ({
    available: false,
    message: "Realtime conversations, public presence, activity feeds, and realtime notifications are unavailable until Streama has persisted messaging, consented visibility, and durable delivery infrastructure.",
  })),
});

export type RealtimeRouter = typeof realtimeRouter;
