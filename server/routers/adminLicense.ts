/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { adminProcedure, router } from "../_core/trpc";

/**
 * Administrative license issuance is unavailable until an approved licensing
 * provider can link verified payments, ownership, and durable device policy.
 */
export const adminLicenseRouter = router({
  status: adminProcedure.query(() => ({
    available: false,
    message: "Administrative license issuance, validation, activation, revocation, and reporting are unavailable until Streama has an approved provider-backed licensing system.",
  })),
});

export type AdminLicenseRouter = typeof adminLicenseRouter;
