/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const fulfillment = readFileSync(resolve(root, "server/services/paymentFulfillmentService.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/PaymentHistory.tsx"), "utf8");
const paypal = readFileSync(resolve(root, "server/routers/paypal.ts"), "utf8");
const stripe = readFileSync(resolve(root, "server/routers/stripe.ts"), "utf8");
const subscription = readFileSync(resolve(root, "server/routers/subscription.ts"), "utf8");
const statusNotifications = readFileSync(resolve(root, "server/services/subscriptionStatusNotifications.ts"), "utf8");

describe("payment history realtime production boundary", () => {
  it("notifies only the fulfilled account with a mutation marker after a newly committed provider payment", () => {
    expect(fulfillment).toContain('type: "payment"');
    expect(fulfillment).toContain('data: { source: "verified_provider" }');
    expect(fulfillment).toContain('if (!("alreadyProcessed" in fulfillment))');
    expect(fulfillment).not.toContain("data: { payment:");
  });

  it("uses the same private mutation-only payment event for verified subscription cancellations", () => {
    const webhooks = readFileSync(resolve(root, "server/paymentWebhooks.ts"), "utf8");
    expect(webhooks).toContain('type: "payment"');
    expect(webhooks).toContain('data: { source },');
    expect(webhooks).toContain('emitPaymentInvalidation(userId, "provider_subscription_status")');
    expect(webhooks).not.toContain("subscription: subscription");
  });

  it("notifies the authenticated PayPal account only after verified capture, activation, or cancellation writes", () => {
    expect(paypal).toContain('emitPaymentInvalidation(ctx.user.id, "verified_provider")');
    expect(paypal).toContain('emitPaymentInvalidation(ctx.user.id, "provider_subscription_status")');
    expect(paypal).toContain('if (!("alreadyProcessed" in fulfillment))');
    expect(paypal).not.toContain("data: { payment:");
  });

  it("notifies the authenticated Stripe account only after verified confirmation or cancellation writes", () => {
    expect(stripe).toContain('emitPaymentInvalidation(ctx.user.id, "verified_provider")');
    expect(stripe).toContain('emitPaymentInvalidation(ctx.user.id, "provider_subscription_status")');
    expect(stripe).toContain('if (!("alreadyProcessed" in fulfillment))');
    expect(stripe).not.toContain("data: { payment:");
  });

  it("notifies the authenticated account after the general provider cancellation writer commits", () => {
    expect(subscription).toContain('type: "payment"');
    expect(subscription).toContain('data: { source: "provider_subscription_status" }');
    expect(subscription).not.toContain("data: { payment:");
  });

  it("persists provider-verified subscription status notices and signals notification refresh without provider payloads", () => {
    expect(statusNotifications).toContain('type: "system_alert"');
    expect(statusNotifications).toContain('type: "notification"');
    expect(statusNotifications).toContain('data: { source: "subscription_status" }');
    [paypal, stripe, subscription, fulfillment].forEach(source => {
      expect(source).toContain("createSubscriptionStatusNotification");
      expect(source).toContain("emitSubscriptionStatusNotificationInvalidation");
    });
    expect(statusNotifications).not.toContain("subscriptionId");
    expect(statusNotifications).not.toContain("paymentId");
  });

  it("refreshes persisted payment history from private payment events without polling", () => {
    expect(page).toContain('useRealtimeSubscription({ channels: [], onUpdate: refreshPaymentHistory })');
    expect(page).toContain('utils.realtimeContent.getPaymentHistory.invalidate()');
    expect(page).not.toContain('refetchInterval');
  });
});
