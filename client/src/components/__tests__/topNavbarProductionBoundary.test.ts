/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("top navigation production boundary", () => {
  it("does not retain the unused legacy navigation with hardcoded points or inert search", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/components/TopNavbar.tsx"))).toBe(false);
  });
});
