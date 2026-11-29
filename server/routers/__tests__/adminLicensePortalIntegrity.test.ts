/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const portal = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/AdminLicensePortal.tsx"), "utf8");
const router = readFileSync(resolve(import.meta.dirname, "../ownerLicense.ts"), "utf8");

describe("Administrator license portal integrity", () => {
  it("keeps owner license management unavailable until provider-backed fulfillment exists", () => {
    expect(router).toContain("status: adminProcedure.query");
    expect(router).toContain("available: false");
    expect(router).toContain("provider-backed licensing fulfillment system");
    expect(router).not.toContain("generateLicense:");
    expect(router).not.toContain("getAllLicenses:");
    expect(portal).toContain("License provisioning is unavailable");
    expect(portal).toContain("provider-backed licensing system");
    expect(portal).not.toContain("generateMutation");
    expect(portal).not.toContain("License Key");
  });
});
