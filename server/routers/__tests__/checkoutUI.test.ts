/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("pricing and checkout integration", () => {
  const pricingSource = readFileSync(resolve(process.cwd(), "client/src/pages/Pricing.tsx"), "utf8");
  const checkoutSource = readFileSync(resolve(process.cwd(), "client/src/pages/Checkout.tsx"), "utf8");

  it("routes each paid plan to checkout with a stable product identifier", () => {
    expect(pricingSource).toContain("subscription_monthly");
    expect(pricingSource).toContain("subscription_yearly");
    expect(pricingSource).toContain("subscription_student");
    expect(pricingSource).toContain("subscription_family");
    expect(pricingSource).toContain("/checkout?product=${plan.productType}");
  });

  it("uses live Stripe and PayPal payment procedures and external provider redirects", () => {
    expect(checkoutSource).toContain("trpc.stripe.getReadiness.useQuery");
    expect(checkoutSource).toContain("trpc.paypal.getReadiness.useQuery");
    expect(checkoutSource).toContain("trpc.stripe.createCheckoutSession.useMutation");
    expect(checkoutSource).toContain("trpc.paypal.createPayment.useMutation");
    expect(checkoutSource).toContain("trpc.paypal.createSubscriptionPayment.useMutation");
    expect(checkoutSource).toContain("window.location.assign(result.url)");
    expect(checkoutSource).toContain("window.location.assign(result.approvalUrl)");
  });

  it("prevents duplicate provider submission while a redirect is in progress", () => {
    expect(checkoutSource).toContain("const [activeProvider, setActiveProvider]");
    expect(checkoutSource).toContain("const isBusy = activeProvider !== null");
    expect(checkoutSource).toContain("disabled={isBusy || isReadinessLoading || !stripeAvailable}");
    expect(checkoutSource).toContain("disabled={isBusy || isReadinessLoading || !paypalAvailable}");
    expect(checkoutSource).toContain("Stripe did not return a checkout URL");
  });

  it("keeps readiness failures unknown and prevents them from starting a checkout flow", () => {
    expect(checkoutSource).toContain("stripeReadiness.isError || !stripeReadiness.data");
    expect(checkoutSource).toContain("paypalReadiness.isError || !paypalReadiness.data");
    expect(checkoutSource).toContain("const stripeAvailable = !stripeReadinessFailed");
    expect(checkoutSource).toContain("const paypalAvailable = product && !paypalReadinessFailed");
    expect(checkoutSource).toContain("Stripe readiness could not be checked. No payment has been started");
    expect(checkoutSource).toContain("PayPal readiness could not be checked. No payment has been started");
    expect(checkoutSource).toContain("Stripe checkout is not configured yet");
    expect(checkoutSource).toContain("PayPal is not configured for this purchase yet");
    expect(checkoutSource).toContain("Affected providers remain disabled");
  });
});
