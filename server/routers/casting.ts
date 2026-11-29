/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { protectedProcedure, router } from "../_core/trpc";

/**
 * Device discovery, pairing, and session control remain browser/provider-owned.
 * Streama deliberately stores no user-supplied device identifiers because those
 * records cannot prove a native remote-playback session exists.
 */
export const castingRouter = router({
  availability: protectedProcedure.query(() => ({
    available: false,
    message: "Casting is initiated only by the browser on an active authorized media element. Streama does not discover, pair, save, or remotely control casting devices.",
  })),
});
