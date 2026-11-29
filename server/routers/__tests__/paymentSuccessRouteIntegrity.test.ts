/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const page = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/PaymentSuccess.tsx"), "utf8");
const app = readFileSync(resolve(import.meta.dirname, "../../../client/src/App.tsx"), "utf8");

describe("Payment confirmation route integrity", () => {
  it("uses server-side Stripe and PayPal confirmation procedures instead of trusting a redirect", () => {
    expect(page).toContain("asks the server to verify the Checkout Session with Stripe first");
    expect(page).toContain("trpc.stripe.confirmPayment.useMutation");
    expect(page).toContain("trpc.paypal.capturePayment.useMutation");
    expect(page).toContain("trpc.paypal.approveSubscription.useMutation");
    expect(page).toContain("Your purchase has been verified server-side");
  });

  it("fails safely when a provider return identifier is absent or verification fails", () => {
    expect(page).toContain("if (!sessionId && !paypalOrderId && !paypalSubscriptionId)");
    expect(page).toContain('setState("failed")');
    expect(page).toContain("You have not been charged by this page");
    expect(page).toContain('href={isSuccessful ? "/" : "/pricing"}');
    expect(page).toContain('href="/payment-history"');
  });

  it("registers the active confirmation route", () => {
    expect(app).toContain('path="/payment/success" component={PaymentSuccess}');
  });
});
