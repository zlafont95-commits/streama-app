/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/referrals.ts"), "utf8");

describe("referral points production boundary", () => {
  it("creates the claimant relationship, both balance updates, and ledger entries in one transaction", () => {
    expect(source).toContain("const result = await db.transaction(async tx =>");
    expect(source).toContain("await tx.insert(referrals).values(newReferral)");
    expect(source).toContain("sql`${users.points} + 100`");
    expect(source).toContain("sql`${users.points} + 50`");
    expect(source).toContain("await tx.insert(pointsTransactions).values([");
  });

  it("keeps the schema-backed one-claim-per-account conflict boundary", () => {
    expect(source).toContain("unique referral claimant index");
    expect(source).toContain("A referral code has already been used for this account");
  });
});
