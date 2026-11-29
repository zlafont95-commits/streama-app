/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../../..");
const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { scripts: Record<string, string> };

describe("repository tooling production boundary", () => {
  it("does not retain a utility that rewrites pages to mock data", () => {
    expect(existsSync(resolve(root, "scripts/use-mock-data.mjs"))).toBe(false);
  });

  it("does not retain a local subscription-plan seed utility outside provider-owned provisioning", () => {
    expect(existsSync(resolve(root, "scripts/seed-plans.ts"))).toBe(false);
    expect(Object.keys(packageJson.scripts).some(script => /seed.*plan|plan.*seed/i.test(script))).toBe(false);
  });
});
