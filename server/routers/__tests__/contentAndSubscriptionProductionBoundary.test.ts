/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const music = source("server/routers/music.ts");
const webSearch = source("server/routers/webSearch.ts");
const subscription = source("server/routers/subscription.ts");

describe("content and subscription production boundaries", () => {
  it("does not return mock music search records", () => {
    expect(music).not.toContain("mockResults");
    expect(music).not.toContain("Summer Vibes");
    expect(music).toContain("Music catalog search is unavailable");
  });

  it("does not return fabricated music recommendations", () => {
    expect(music).not.toContain("mockRecommendations");
    expect(music).not.toContain("Recommended Song 1");
    expect(music).toContain("Recommendations are unavailable");
  });

  it("returns explicit empty content results until a search provider is configured", () => {
    expect(webSearch).toContain("const unavailableSearch");
    expect(webSearch).toContain("available: false");
    expect(webSearch).toContain("resultCount: 0");
    expect(webSearch).toContain("results: []");
  });

  it("does not retain a mock external search provider or example.com result URLs", () => {
    expect(webSearch).not.toContain("mockSearchProvider");
    expect(webSearch).not.toContain("Mock Search Provider");
    expect(webSearch).not.toContain("example.com/result-");
  });

  it("bounds every search result request", () => expect(webSearch.match(/\.int\(\)\.min\(1\)\.max\(20\)/g)).toHaveLength(5));

  it("keeps legacy subscription information read-only", () => {
    expect(subscription).toContain("Read-only legacy subscription information");
    expect(subscription).toContain("getPlans: protectedProcedure");
    expect(subscription).toContain("getStatus: protectedProcedure");
  });

  it("does not retain legacy direct checkout, capture, redemption, or cancellation mutations", () => {
    expect(subscription).not.toContain("createPayPalOrder:");
    expect(subscription).not.toContain("capturePayPalOrder:");
    expect(subscription).not.toContain("redeemPoints:");
    expect(subscription).not.toContain("cancelSubscription:");
  });

  it("does not retain direct payment, subscription, or points mutation helpers", () => {
    expect(subscription).not.toContain("createPayment");
    expect(subscription).not.toContain("updateUserSubscription");
    expect(subscription).not.toContain("updateUserPoints");
    expect(subscription).not.toContain("createPointsTransaction");
  });

  it("documents verified Stripe and PayPal provider ownership of paid entitlements", () => expect(subscription).toContain("Stripe and PayPal provider routers exclusively"));
});
