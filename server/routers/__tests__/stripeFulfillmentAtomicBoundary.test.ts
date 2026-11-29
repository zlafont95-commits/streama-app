/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/stripe.ts"), "utf8");

describe("Stripe fulfillment production boundary", () => {
  it("uses one transactional pending-to-completed lock for verified fulfillment", () => {
    expect(source).toContain("return db.transaction(async tx =>");
    expect(source).toContain('eq(payments.status, "pending")');
    expect(source).toContain("alreadyProcessed: true");
    expect(source).toContain("sql`${users.points} + ${pointsAwarded}`");
  });

  it("does not grant unverified bonus points when a subscription is activated", () => {
    expect(source).not.toContain("bonusPoints");
    expect(source).not.toContain('type: "bonus"');
  });
});
