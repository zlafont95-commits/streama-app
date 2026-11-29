/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const home = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");
const notifications = readFileSync(resolve(process.cwd(), "client/src/pages/Notifications.tsx"), "utf8");
const paymentHistory = readFileSync(resolve(process.cwd(), "client/src/pages/PaymentHistory.tsx"), "utf8");
const realtimeRouter = readFileSync(resolve(process.cwd(), "server/routers/realtimeContent.ts"), "utf8");
const realtimeService = readFileSync(resolve(process.cwd(), "server/services/realtimeDataService.ts"), "utf8");

describe("realtime account-data production boundary", () => {
  it("scopes realtime activity, notifications, and payments to the authenticated account", () => {
    expect(realtimeRouter).toContain("generateLiveActivityData(ctx.user.id)");
    expect(realtimeRouter).toContain("generateLiveNotificationData(ctx.user.id)");
    expect(realtimeRouter).toContain("generateLivePaymentData(ctx.user.id)");
    expect(realtimeService).toContain("getUserNotifications(userId)");
    expect(realtimeService).toContain("getPaymentHistory(userId)");
  });

  it("does not retain fabricated notification, payment, leaderboard, or account-statistics values", () => {
    ["New Release Available", "Premium Subscription", "favoriteGenre: 'Unknown'", "amount: 9.99"].forEach(marker => expect(realtimeService).not.toContain(marker));
    expect(realtimeRouter).toContain("Public leaderboards are unavailable");
    expect(realtimeRouter).toContain("verified analytics-event pipeline");
  });

  it("keeps client interactions persisted and does not simulate receipts or shared community activity", () => {
    expect(home).toContain("Your recent activity");
    expect(home).toContain("Recorded {item.activityType} activity");
    expect(home).not.toContain("Shared {item.activityType} activity");
    expect(home).toContain("const trackItems = (tracks.data?.data ?? []).map");
    expect(home).toContain("tracks.isError ? <ErrorSection>");
    expect(home).toContain("playlists.isError ? <ErrorSection>");
    expect(home).toContain("videos.isError ? <ErrorSection>");
    expect(home).toContain("activity.isError ? <ErrorSection>");
    expect(home).toContain("No published track catalog is available yet.");
    expect(notifications).toContain("trpc.notifications.getAll.useQuery");
    expect(notifications).toContain("trpc.notifications.delete.useMutation");
    expect(notifications).not.toContain("@ts-nocheck");
    expect(paymentHistory).toContain("Receipts and payment details are available only through the payment provider");
    expect(paymentHistory).not.toContain("Downloading receipt");
    expect(paymentHistory).not.toContain("Viewing details");
  });
});
