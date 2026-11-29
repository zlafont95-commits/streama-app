/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/users.ts"), "utf8");

describe("video-invite points production boundary", () => {
  it("uses an atomic conditional balance debit before creating an invite", () => {
    expect(source).toContain("await db.transaction(async tx =>");
    expect(source).toContain("gte(users.points, pricingOption.pointsCost)");
    expect(source).toContain("sql`${users.points} - ${pricingOption.pointsCost}`");
    expect(source).toContain("tx.insert(pointsTransactions)");
    expect(source).toContain("tx.insert(videoInvites)");
  });
});
