/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("license enforcement production boundary", () => {
  it("does not retain license keys, device identifiers, or validation status in browser storage", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/hooks/useLicenseEnforcement.ts"), "utf8");
    expect(source).toContain("persisted server-side licensing");
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("licenseEnforcement.");
    expect(source).not.toContain("musicstream_license_key");
  });
});
