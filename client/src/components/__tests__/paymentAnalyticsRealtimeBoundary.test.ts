/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const page = readFileSync(resolve(root, "client/src/pages/PaymentAnalyticsDashboard.tsx"), "utf8");
const relay = readFileSync(resolve(root, "server/services/realtimeSubscriptions.ts"), "utf8");
const websocket = readFileSync(resolve(root, "server/websocket/wsServer.ts"), "utf8");
const fulfillment = readFileSync(resolve(root, "server/services/paymentFulfillmentService.ts"), "utf8");

describe("payment analytics realtime boundary", () => {
  it("refreshes only persisted administrator aggregates from a mutation-only analytics event", () => {
    expect(page).toContain('channels: ["admin:analytics"]');
    expect(page).toContain('update.type !== "analytics"');
    expect(page).toContain("utils.paymentAnalytics.getRevenueOverview.invalidate()");
    expect(page).toContain("utils.paymentAnalytics.getPaymentMethodDistribution.invalidate()");
    expect(page).not.toContain("refetchInterval");
  });

  it("authorizes the analytics channel by persisted administrator role and omits analytics data from its event", () => {
    expect(websocket).toContain('channel === "admin:analytics"');
    expect(websocket).toContain('account[0]?.role === "admin"');
    expect(relay).toContain('type: "analytics"');
    expect(relay).toContain('data: { source: "verified_payment" }');
    expect(relay).not.toContain("totalRevenue");
    expect(fulfillment).toContain("broadcastAdminAnalyticsInvalidation()");
  });
});
