/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Regression coverage for real PayPal REST integration safeguards.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { initializePayPal } from "../../paypal";

describe("PayPal provider safeguards", () => {
  it("rejects incomplete PayPal API credentials before provider requests", () => {
    expect(() => initializePayPal({ clientId: "", clientSecret: "secret", mode: "sandbox" })).toThrow(
      "PAYPAL_CLIENT_ID",
    );
    expect(() => initializePayPal({ clientId: "client", clientSecret: "", mode: "live" })).toThrow(
      "PAYPAL_CLIENT_ID",
    );
  });

  it("uses REST Orders and Billing Subscriptions instead of generated simulated IDs", () => {
    const serviceSource = readFileSync(resolve(process.cwd(), "server/paypal.ts"), "utf8");
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/paypal.ts"), "utf8");

    expect(serviceSource).toContain('"/v2/checkout/orders"');
    expect(serviceSource).toContain('"/v1/billing/subscriptions"');
    expect(routerSource).toContain("capturePayPalOrder");
    expect(routerSource).toContain("getPayPalSubscriptionDetails");
    expect(routerSource).not.toContain("sandbox.paypal.com/checkoutnow?token=EC-");
    expect(routerSource).not.toContain("id: `pay_${Date.now()}`");
  });
});
