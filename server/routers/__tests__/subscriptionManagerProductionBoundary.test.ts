/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(process.cwd(), "client/src/pages/SubscriptionManager.tsx"), "utf8");

describe("Subscription Manager production boundary", () => {
  it("renders server-owned inactive or free membership state without simulating an active subscription", () => {
    expect(page).toContain("trpc.subscription.getStatus.useQuery");
    expect(page).toContain('inactive: { label: "Inactive"');
    expect(page).toContain('There is no active provider subscription that can be cancelled from this page.');
    expect(page).toContain("const isFree = !membership.tier || membership.tier === \"free\"");
    expect(page).not.toContain("setMembership");
    expect(page).not.toContain("localStorage");
  });

  it("keeps cancellation provider-backed and confirms query loading and failure states", () => {
    expect(page).toContain("trpc.subscription.cancelProviderSubscription.useMutation");
    expect(page).toContain("statusQuery.isLoading");
    expect(page).toContain("We could not load your membership.");
    expect(page).toContain("Cancellation is sent to the recorded payment provider server-side");
  });
});
