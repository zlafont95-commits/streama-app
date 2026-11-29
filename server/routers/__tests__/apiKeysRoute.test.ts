/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/ApiKeys.tsx"), "utf8");
const legacyService = resolve(import.meta.dirname, "../../../client/src/services/apiKeysService.ts");

describe("API Keys route", () => {
  it("does not present a simulated media grid or expose provider secrets", () => {
    expect(source).toContain("Provider secrets are not displayed in Streama");
    expect(source).toContain("Managed credentials");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("accessToken");
  });

  it("keeps browser credential storage and simulated provider connection tests out of the shipped client", () => {
    expect(existsSync(legacyService)).toBe(false);
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("testConnection");
    expect(source).toContain('href="/integrations"');
  });
});
