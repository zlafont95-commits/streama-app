/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { protectedProcedure, router } from "../_core/trpc";

/**
 * License issuance, device activation, and validation are intentionally disabled.
 * A production implementation requires an owner-approved, provider-backed license
 * catalog, payment linkage, durable ownership checks, and audited activation policy.
 */
export const licenseRouter = router({
  status: protectedProcedure.query(() => ({
    available: false,
    message: "License issuance, validation, activation, and device management are unavailable until Streama has a provider-backed licensing system with verified ownership and payment linkage.",
  })),
});
