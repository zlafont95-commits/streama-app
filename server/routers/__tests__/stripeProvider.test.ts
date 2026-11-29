/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * These tests prevent a regression to simulated payment IDs or browser-controlled totals.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import {
  isSuccessfulCheckoutSession,
  isSuccessfulPaymentIntent,
  STRIPE_PRODUCT_CATALOG,
} from "../../stripe";

describe("Stripe provider safeguards", () => {
  it("uses a server-owned product catalog with positive, fixed charge amounts", () => {
    for (const product of Object.values(STRIPE_PRODUCT_CATALOG)) {
      expect(product.amount).toBeGreaterThan(0);
      expect(product.currency).toBe("usd");
      expect(product.name.length).toBeGreaterThan(0);
    }

    expect(STRIPE_PRODUCT_CATALOG.subscription_monthly.mode).toBe("subscription");
    expect(STRIPE_PRODUCT_CATALOG.points_package.mode).toBe("payment");
    expect(STRIPE_PRODUCT_CATALOG.points_package.points).toBe(1000);
  });

  it("accepts only Stripe-reported completed statuses", () => {
    expect(isSuccessfulCheckoutSession({ payment_status: "paid" } as Stripe.Checkout.Session)).toBe(true);
    expect(isSuccessfulCheckoutSession({ payment_status: "no_payment_required" } as Stripe.Checkout.Session)).toBe(true);
    expect(isSuccessfulCheckoutSession({ payment_status: "unpaid" } as Stripe.Checkout.Session)).toBe(false);

    expect(isSuccessfulPaymentIntent({ status: "succeeded" } as Stripe.PaymentIntent)).toBe(true);
    expect(isSuccessfulPaymentIntent({ status: "processing" } as Stripe.PaymentIntent)).toBe(false);
  });

  it("does not retain simulated Stripe API behavior in the live payment router", () => {
    const routerSource = readFileSync(resolve(process.cwd(), "server/routers/stripe.ts"), "utf8");
    const providerSource = readFileSync(resolve(process.cwd(), "server/stripe.ts"), "utf8");

    expect(routerSource).not.toContain("mockStripeAPI");
    expect(routerSource).toContain("retrieveStripeCheckoutSession");
    expect(routerSource).toContain("retrieveStripePaymentIntent");
    expect(providerSource).toContain("stripe.checkout.sessions.create");
    expect(providerSource).toContain("unit_amount: product.amount");
  });
});
