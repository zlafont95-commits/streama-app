/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("component showcase production boundary", () => {
  it("does not retain an unmounted demo page with suppressed type checks", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/pages/ComponentShowcase.tsx"))).toBe(false);
  });
});
