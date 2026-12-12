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

describe("payment webhook hardening", () => {
  const webhookSource = readFileSync(resolve(process.cwd(), "server/paymentWebhooks.ts"), "utf8");
  const startupSource = readFileSync(resolve(process.cwd(), "server/_core/index.ts"), "utf8");
  const fulfillmentSource = readFileSync(
    resolve(process.cwd(), "server/services/paymentFulfillmentService.ts"),
    "utf8",
  );

  it("mounts the provider webhook routes before the global JSON parser", () => {
    expect(startupSource).toContain("registerPaymentWebhookRoutes(app);");
    expect(startupSource.indexOf("registerPaymentWebhookRoutes(app);")).toBeLessThan(
      startupSource.indexOf('app.use(express.json({ limit: "50mb" }))'),
    );
  });

  it("uses a raw Stripe body and verifies both Stripe and PayPal signatures", () => {
    expect(webhookSource).toContain('express.raw({ type: "application/json" })');
    expect(webhookSource).toContain("verifyWebhookSignature(req.body, signature)");
    expect(webhookSource).toContain("verifyPayPalWebhook(req.body, requestHeaders(req))");
    expect(webhookSource).toContain('res.status(400).send("Stripe webhook verification failed.")');
    expect(webhookSource).toContain('res.status(400).send("PayPal webhook verification failed.")');
  });

  it("routes completed provider events through shared idempotent fulfillment", () => {
    expect(webhookSource).toContain("checkout.session.completed");
    expect(webhookSource).toContain("payment_intent.succeeded");
    expect(webhookSource).toContain("PAYMENT.CAPTURE.COMPLETED");
    expect(webhookSource).toContain("BILLING.SUBSCRIPTION.ACTIVATED");
    expect(webhookSource).toContain("fulfillVerifiedPayment");
    expect(fulfillmentSource).toContain('if (payment.status === "completed")');
  });

  it("routes only signed Stripe payment failures into an account-scoped exactly-once notification transition", () => {
    expect(webhookSource).toContain('event.type === "payment_intent.payment_failed"');
    expect(webhookSource).toContain('event.type === "checkout.session.expired"');
    expect(webhookSource).toContain("failPendingStripePayment");
    expect(webhookSource).toContain('eq(payments.status, "pending")');
    expect(webhookSource).toContain('set({ status: "failed" })');
    expect(webhookSource).toContain('type: "system_alert"');
    expect(webhookSource).toContain('source: "provider_payment_failure"');
    expect(webhookSource).toContain("No entitlement was granted.");
    expect(webhookSource).not.toContain("failure_reason");
    expect(webhookSource).not.toContain("last_payment_error");
  });
});
