/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { publicProcedure, router } from "../_core/trpc";

/**
 * Startup checks, periodic checks, device activation, and generated device IDs
 * are disabled until Streama uses an approved provider-backed licensing system.
 */
export const licenseEnforcementRouter = router({
  status: publicProcedure.query(() => ({
    available: false,
    message: "License enforcement and device activation are unavailable until Streama has a provider-backed licensing system with verified ownership and durable device policy.",
  })),
});
