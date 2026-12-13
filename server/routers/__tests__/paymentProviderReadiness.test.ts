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

const readProjectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("payment provider readiness safeguards", () => {
  const stripeSource = readProjectFile("server/routers/stripe.ts");
  const paypalSource = readProjectFile("server/routers/paypal.ts");
  const checkoutSource = readProjectFile("client/src/pages/Checkout.tsx");

  it("returns Stripe configuration booleans without returning secret values", () => {
    expect(stripeSource).toContain("getReadiness: protectedProcedure.query");
    expect(stripeSource).toContain("configured: Boolean(process.env.STRIPE_SECRET_KEY)");
    expect(stripeSource).toContain("webhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET)");
    expect(stripeSource).not.toContain("secretKey: process.env.STRIPE_SECRET_KEY");
  });

  it("reports PayPal credential and per-plan capability without returning credentials", () => {
    expect(paypalSource).toContain("credentialsConfigured");
    expect(paypalSource).toContain("subscriptionProductsReady");
    expect(paypalSource).not.toContain("clientSecret: process.env.PAYPAL_CLIENT_SECRET");
  });

  it("disables an unavailable provider before provider-side checkout starts", () => {
    expect(checkoutSource).toContain("!stripeAvailable");
    expect(checkoutSource).toContain("!paypalAvailable");
    expect(checkoutSource).toContain("Only configured payment providers are available for this purchase.");
  });
});
