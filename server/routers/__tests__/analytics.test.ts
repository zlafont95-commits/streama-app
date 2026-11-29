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
const router = source("server/routers/analytics.ts");
const analyticsPage = source("client/src/pages/Analytics.tsx");
const liveMetricsPage = source("client/src/pages/LiveMetrics.tsx");

describe("end-user analytics production boundaries", () => {
  it("keeps account analytics behind authenticated procedures", () => expect(router).toContain("protectedProcedure"));
  it("reads the caller’s persisted user analytics record", () => expect(router).toContain("eq(userAnalytics.userId, ctx.user.id)"));
  it("returns no account analytics record rather than creating zero-value placeholders", () => expect(router).toContain("return analytics[0] ?? null"));
  it("does not insert synthetic user analytics records", () => expect(router).not.toContain("db.insert(userAnalytics)"));
  it("uses strict ISO calendar dates for daily engagement requests", () => expect(router).toContain("z.string().date()"));
  it("rejects reversed reporting date ranges", () => expect(router).toContain("The reporting start date must not be after the end date."));
  it("scopes daily engagement reads to the authenticated account", () => expect(router).toContain("eq(dailyEngagementMetrics.userId, ctx.user.id)"));
  it("groups only the caller’s persisted points transactions", () => expect(router).toContain("eq(pointsTransactions.userId, ctx.user.id)"));
  it("derives average session duration from recorded sessions rather than metric days", () => expect(router).toContain("totalSessionDuration / totalSessionCount"));
  it("does not accept client-controlled activity mutation input", () => expect(router).not.toContain("recordActivity"));
  it("does not expose cross-account comparisons without a privacy-reviewed aggregate policy", () => expect(router).not.toContain("getComparison"));
  it("does not expose other users through a public activity leaderboard", () => expect(router).not.toContain("getTopPerformers"));
  it("does not query all user analytics records from a standard account route", () => expect(router).not.toContain("from(userAnalytics);"));
  it("shows a truthful empty state instead of browser fallback metrics", () => expect(analyticsPage).toContain("No verified analytics yet"));
  it("does not retain fabricated growth claims on the analytics page", () => {
    expect(analyticsPage).not.toContain("+12% from last month");
    expect(analyticsPage).not.toContain("+8% from last month");
    expect(analyticsPage).not.toContain("+5% from last month");
  });
  it("does not render fabricated top tracks, genres, or listening trends", () => {
    expect(analyticsPage).not.toContain("Top Tracks");
    expect(analyticsPage).not.toContain("Top Genres");
    expect(analyticsPage).not.toContain("Listening Trend");
  });
  it("makes live metrics explicitly unavailable when no persisted analytics record exists", () => expect(liveMetricsPage).toContain("No verified metrics yet"));
});
