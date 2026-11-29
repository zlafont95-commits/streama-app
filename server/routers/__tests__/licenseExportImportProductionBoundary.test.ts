/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/licenseExportImport.ts"), "utf8");

describe("license export and import production boundary", () => {
  it("keeps licensing operations owner-gated but unavailable without a persisted audited system", () => {
    expect(source).toContain("const ownerProcedure");
    expect(source).toContain("available: false");
    expect(source).toContain("persisted, audited licensing system");
  });

  it("does not retain fabricated licenses, reports, imports, or generated keys", () => {
    ["LIC-XXXX", "totalRevenue", "randomBytes", "exportLicensesAsCSV:", "importLicensesFromCSV:", "bulkGenerateLicenses:"].forEach(marker => expect(source).not.toContain(marker));
  });
});
