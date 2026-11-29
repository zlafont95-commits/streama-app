/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * This test suite protects Streama's provider-gated subscription boundary.
 */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(import.meta.dirname, "../../..");
const readProjectFile = (relativePath: string) =>
  readFileSync(path.join(projectRoot, relativePath), "utf8");

const routerSource = readProjectFile("server/routers.ts");
const subscriptionSource = readProjectFile("server/routers/subscription.ts");
const paypalSource = readProjectFile("server/routers/paypal.ts");
const clientSourceRoot = path.join(projectRoot, "client", "src");

describe("Subscription production boundary", () => {
  it("does not import the simulated subscription-change router", () => {
    expect(routerSource).not.toContain('"./routers/subscriptionChange"');
  });

  it("does not register a subscriptionChange tRPC namespace", () => {
    expect(routerSource).not.toMatch(/subscriptionChange\s*:/);
  });

  it("removes the simulated server router module", () => {
    expect(existsSync(path.join(projectRoot, "server/routers/subscriptionChange.ts"))).toBe(false);
  });

  it("removes the simulated client subscription-change service", () => {
    expect(existsSync(path.join(clientSourceRoot, "services/subscriptionChangeService.ts"))).toBe(false);
  });

  it("removes the simulated subscription-change preview component", () => {
    expect(existsSync(path.join(clientSourceRoot, "components/SubscriptionChangePreview.tsx"))).toBe(false);
  });

  it("removes the simulated subscription-change history component", () => {
    expect(existsSync(path.join(clientSourceRoot, "components/SubscriptionChangeHistory.tsx"))).toBe(false);
  });

  it.each([
    ["legacy basic plan", "plan_basic"],
    ["legacy premium plan", "plan_premium"],
    ["legacy pro plan", "plan_pro"],
    ["fabricated transaction prefix", "txn_123"],
    ["fabricated upgrade price", "price: 9.99"],
    ["fabricated proration", "proratedAmount: 2.50"],
  ])("does not retain %s artifacts in active router registration", (_label, artifact) => {
    expect(routerSource).not.toContain(artifact);
  });

  it.each([
    ["premium monthly", "premium_monthly", "919"],
    ["premium yearly", "premium_yearly", "8919"],
    ["student", "student", "499"],
    ["family", "family", "1499"],
  ])("keeps server-owned %s pricing in the provider product map", (_tier, tier, cents) => {
    expect(paypalSource).toContain(tier);
    expect(paypalSource).toContain(`amount: ${cents}`);
  });

  it.each([
    ["monthly", "subscription_monthly", "PAYPAL_PLAN_MONTHLY", "919"],
    ["yearly", "subscription_yearly", "PAYPAL_PLAN_YEARLY", "8919"],
    ["student", "subscription_student", "PAYPAL_PLAN_STUDENT", "499"],
    ["family", "subscription_family", "PAYPAL_PLAN_FAMILY", "1499"],
  ])("keeps the %s PayPal plan behind a server environment key", (_tier, product, envKey, cents) => {
    expect(paypalSource).toContain(product);
    expect(paypalSource).toContain(envKey);
    expect(paypalSource).toContain(`amount: ${cents}`);
  });

  it("requires an authenticated user for PayPal subscription creation", () => {
    expect(paypalSource).toMatch(/createSubscriptionPayment:\s*protectedProcedure/);
  });

  it("does not expose a browser-side subscription-change REST path", () => {
    const candidateFiles = [
      "services/subscriptionChangeService.ts",
      "components/SubscriptionChangePreview.tsx",
      "components/SubscriptionChangeHistory.tsx",
    ];
    candidateFiles.forEach(file => {
      expect(existsSync(path.join(clientSourceRoot, file))).toBe(false);
    });
  });

  it("retains the real Stripe router alongside PayPal routing", () => {
    expect(routerSource).toContain("stripe: stripeRouter");
    expect(routerSource).toContain("paypal: paypalRouter");
  });

  it("keeps the subscription router as the canonical subscription entry", () => {
    expect(routerSource).toContain("subscription: subscriptionRouter");
  });

  it("uses environment-backed PayPal plan identifiers rather than hardcoded provider plan IDs", () => {
    expect(paypalSource).toContain("process.env[product.envKey]");
  });

  it("does not claim that subscription changes are completed without a provider flow", () => {
    expect(paypalSource).not.toContain("status: 'completed'");
  });

  it("keeps the server-owned subscription product map immutable", () => {
    expect(paypalSource).toContain("as const");
  });

  it("keeps all four commercial subscription product types explicit", () => {
    ["subscription_monthly", "subscription_yearly", "subscription_student", "subscription_family"].forEach(type => {
      expect(paypalSource).toContain(type);
    });
  });

  it("does not reintroduce the legacy basic-plan identifier into canonical subscriptions", () => {
    expect(subscriptionSource).not.toContain("plan_basic");
  });

  it("does not reintroduce the legacy pro-plan identifier into canonical subscriptions", () => {
    expect(subscriptionSource).not.toContain("plan_pro");
  });

  it("does not reintroduce the legacy fabricated 9.99 monthly price into canonical subscriptions", () => {
    expect(subscriptionSource).not.toContain("9.99");
  });

  it("retains a separate one-time points product outside subscription plan selection", () => {
    expect(paypalSource).toContain("points_package");
  });
});
