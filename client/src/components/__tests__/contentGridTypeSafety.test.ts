/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("content grid type-safety boundary", () => {
  it("uses the canonical grid item union instead of suppressing TypeScript", () => {
    const grid = readFileSync(resolve(process.cwd(), "client/src/components/ContentGrid.tsx"), "utf8");
    const card = readFileSync(resolve(process.cwd(), "client/src/components/ContentCard.tsx"), "utf8");
    expect(grid).not.toContain("@ts-nocheck");
    expect(card).toContain("import type { GridItemType }");
    expect(card).toContain("type: GridItemType;");
  });
});
