/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const licenseBoundarySources = [
  "server/routers/license.ts",
  "server/routers/adminLicense.ts",
  "server/routers/ownerLicense.ts",
  "server/routers/licenseValidation.ts",
  "server/routers/licenseEnforcement.ts",
  "server/routers/licenseExportImport.ts",
  "server/routers/licenseProtectedFeatures.ts",
].map(file => readFileSync(resolve(process.cwd(), file), "utf8"));

describe("license management production boundary", () => {
  it("does not accept keys or call browser-facing licensing procedures", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/LicenseManagement.tsx"), "utf8");
    expect(source).toContain("License Management is unavailable");
    expect(source).toContain("does not accept, validate, display, or store license keys");
    expect(source).not.toContain("trpc.license");
    expect(source).not.toContain("Validate & Activate");
    expect(source).not.toContain("licenseKey");
  });

  it("keeps every server licensing surface fail closed until a provider-backed entitlement system exists", () => {
    for (const source of licenseBoundarySources) {
      expect(source).toContain("available: false");
      expect(source).toContain("unavailable until");
      expect(source).not.toContain("generateLicenseKey");
      expect(source).not.toContain("crypto.randomBytes");
    }
  });
});
