/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License validation remains unavailable until Streama has a persisted licensing
 * provider, verified entitlement records, and auditable instance accounting.
 */

import { TRPCError } from "@trpc/server";

export interface LicenseContext {
  licenseKey?: string;
  licenseValid: boolean;
  licenseType?: string;
  expiresAt?: Date | null;
  daysUntilExpiry?: number | null;
}

export const LICENSE_ERRORS = {
  INVALID_FORMAT: { code: "BAD_REQUEST" as const, message: "Invalid license key format" },
  NOT_FOUND: { code: "NOT_FOUND" as const, message: "License not found" },
  EXPIRED: { code: "FORBIDDEN" as const, message: "License has expired" },
  REVOKED: { code: "FORBIDDEN" as const, message: "License has been revoked" },
  INACTIVE: { code: "FORBIDDEN" as const, message: "License is inactive" },
  INSTANCE_LIMIT_EXCEEDED: { code: "FORBIDDEN" as const, message: "License instance limit exceeded" },
  VALIDATION_FAILED: {
    code: "PRECONDITION_FAILED" as const,
    message: "License validation is unavailable until a persisted licensing system is configured",
  },
};

export function isValidLicenseKeyFormat(licenseKey: string): boolean {
  return /^LIC-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(licenseKey);
}

export async function validateLicenseStatus(licenseKey: string): Promise<{ valid: false; reason: string }> {
  if (!isValidLicenseKeyFormat(licenseKey)) return { valid: false, reason: "Invalid license key format" };
  return { valid: false, reason: LICENSE_ERRORS.VALIDATION_FAILED.message };
}

export async function attachLicenseContext(licenseKey?: string): Promise<LicenseContext> {
  return { licenseKey, licenseValid: false };
}

export function createLicenseError(errorType: keyof typeof LICENSE_ERRORS): TRPCError {
  const error = LICENSE_ERRORS[errorType];
  return new TRPCError({ code: error.code, message: error.message });
}

export function clearLicenseCache() {}

export function getCacheStats() {
  return { cachedLicenses: 0, cacheSize: 0, available: false };
}
