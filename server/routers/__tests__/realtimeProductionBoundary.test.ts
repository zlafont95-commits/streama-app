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
const router = source("server/routers/realtimeFeatures.ts");
const provider = source("server/services/realtimeDataProvider.ts");

describe("realtime production boundaries", () => {
  it("does not disclose a public leaderboard until consented visibility exists", () => {
    expect(router).toContain("Public leaderboards are unavailable");
    expect(router).toContain("const unavailablePublicPresence");
    expect(router).not.toContain("getLeaderboardData(input.limit)");
  });

  it("does not disclose public presence until user-controlled visibility exists", () => {
    expect(router).toContain("Public presence is unavailable");
    expect(router).not.toContain("getActiveUsers(input.limit)");
  });

  it("restricts global realtime cache clearing to administrators", () => {
    expect(router).toContain("clearCache: adminProcedure");
  });

  it("reads notifications from persisted, non-expired records for the caller", () => {
    expect(provider).toContain("from(notifications)");
    expect(provider).toContain("eq(notifications.userId, userId)");
    expect(provider).toContain("isNull(notifications.expiresAt)");
  });

  it("reads payment history from persisted caller-owned payment records", () => {
    expect(provider).toContain("from(payments)");
    expect(provider).toContain("eq(payments.userId, userId)");
    expect(provider).toContain("paymentMethod: payments.paymentMethod");
  });

  it("returns only achievements unlocked by the requesting user", () => {
    expect(provider).toContain("from(userAchievements)");
    expect(provider).toContain("eq(userAchievements.userId, userId)");
    expect(provider).toContain("innerJoin(achievements");
  });

  it("does not retain real-time placeholders claiming to fetch notification or payment data", () => {
    expect(provider).not.toContain("This would typically fetch from a notifications table");
    expect(provider).not.toContain("This would fetch from payments table");
  });
});
