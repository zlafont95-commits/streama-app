/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("SubscriptionManager route", () => {
  const page = projectFile("client/src/pages/SubscriptionManager.tsx");
  const subscriptionRouter = projectFile("server/routers/subscription.ts");

  it("reads authenticated status and points from the real subscription contract", () => {
    expect(subscriptionRouter).toContain("getStatus: protectedProcedure.query");
    expect(page).toContain("trpc.subscription.getStatus.useQuery");
    expect(page).toContain("Streama Points");
    expect(page).not.toContain("Using mock data instead");
  });

  it("offers billing history and membership selection rather than simulating a provider result", () => {
    expect(page).toContain('href="/pricing"');
    expect(page).toContain('href="/payment-history"');
    expect(page).toContain("Billing changes are confirmed by the payment provider");
  });

  it("requires an explicit confirmation and delegates cancellation only to the authenticated account’s recorded provider", () => {
    expect(subscriptionRouter).toContain("cancelProviderSubscription: protectedProcedure.mutation");
    expect(subscriptionRouter).toContain("getCurrentProviderSubscription(ctx.user.id)");
    expect(subscriptionRouter).toContain("cancelStripeSubscription(providerSubscription.subscriptionId)");
    expect(subscriptionRouter).toContain("cancelPayPalSubscription(providerSubscription.subscriptionId");
    expect(page).toContain("trpc.subscription.cancelProviderSubscription.useMutation");
    expect(page).toContain("Confirm cancellation");
    expect(page).toContain("Cancellation is sent to the recorded payment provider server-side");
    expect(page).not.toContain("trpc.stripe.cancelSubscription.useMutation");
  });
});
