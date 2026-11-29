/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("points writer inventory production boundary", () => {
  it("keeps retired generic and engagement writers out of the repository", () => {
    const db = read("server/db.ts");
    const engagement = read("server/db/engagementDb.ts");

    expect(db).not.toContain("updateUserPoints");
    expect(db).not.toContain("createPointsTransaction");
    expect(engagement).not.toContain("earnPointsDb");
    expect(engagement).not.toContain("redeemPointsDb");
    expect(engagement).not.toContain("giftPointsDb");
  });

  it("requires every retained points writer to use an atomic provider or verified-event lock", () => {
    const paypal = read("server/routers/paypal.ts");
    const stripe = read("server/routers/stripe.ts");
    const webhooks = read("server/services/paymentFulfillmentService.ts");
    const referrals = read("server/routers/referrals.ts");
    const invites = read("server/routers/users.ts");

    for (const source of [paypal, stripe, webhooks]) {
      expect(source).toContain("transaction(async tx =>");
      expect(source).toContain('eq(payments.status, "pending")');
    }
    expect(referrals).toContain("transaction(async tx =>");
    expect(referrals).toContain("unique referral claimant index");
    expect(invites).toContain("gte(users.points, pricingOption.pointsCost)");
    expect(invites).toContain("tx.insert(videoInvites)");
  });

  it("emits a private mutation-only points invalidation after each committed retained balance change", () => {
    const webhooks = read("server/services/paymentFulfillmentService.ts");
    const referrals = read("server/routers/referrals.ts");
    const invites = read("server/routers/users.ts");

    expect(webhooks).toContain('type: "points", action: "changed", data: { source: "verified_payment" }');
    expect(referrals).toContain('type: "points", action: "changed", data: { source: "verified_referral" }');
    expect(invites).toContain('type: "points", action: "changed", data: { source: "verified_video_invite" }');
    expect(webhooks).not.toContain("data: { balance:");
    expect(referrals).not.toContain("data: { balance:");
    expect(invites).not.toContain("data: { balance:");
  });
});
