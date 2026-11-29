/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { publicProcedure, router } from "../_core/trpc";

/**
 * Public license validation and device activation are disabled until the
 * provider-backed licensing system has verified ownership, payment linkage,
 * and durable device-activation rules.
 */
export const licenseValidationRouter = router({
  status: publicProcedure.query(() => ({
    available: false,
    message: "Public license validation, activation, status, history, and analytics are unavailable until Streama has a provider-backed licensing system.",
  })),
});

export type LicenseValidationRouter = typeof licenseValidationRouter;
