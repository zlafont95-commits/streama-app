/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("not found production boundary", () => {
  it("renders a typed 404 state without placeholder content, simulated actions, or TypeScript suppression", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/NotFound.tsx"), "utf8");
    ["@ts-nocheck", "via.placeholder", "console.log", "toast.success", "ContentGrid", "TODO: Connect to backend router"].forEach(marker => {
      expect(source).not.toContain(marker);
    });
    expect(source).toContain("This page is not available.");
  });
});
