/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "../_core/trpc";
import { ENV } from "../_core/env";

const ownerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.openId !== ENV.ownerOpenId) throw new TRPCError({ code: "FORBIDDEN", message: "Only the application owner can access this resource" });
  return next({ ctx });
});

/**
 * Licensing export, import, analytics, and issuance are unavailable until Streama has a
 * persisted licensing model, authoritative fulfillment records, and audited owner workflows.
 */
export const licenseExportImportRouter = router({
  status: ownerProcedure.query(() => ({
    available: false,
    message: "License export, import, analytics, and generation are unavailable until Streama implements a persisted, audited licensing system.",
  })),
});
