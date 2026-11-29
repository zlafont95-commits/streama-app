/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { adminProcedure, router } from "../_core/trpc";

/**
 * Owner license provisioning is intentionally unavailable until an approved
 * licensing provider and payment-linked fulfillment system are configured.
 */
export const ownerLicenseRouter = router({
  status: adminProcedure.query(() => ({
    available: false,
    message: "Owner license issuance, validation, activation, revocation, and reporting are unavailable until Streama has an approved provider-backed licensing fulfillment system.",
  })),
});

export type OwnerLicenseRouter = typeof ownerLicenseRouter;
