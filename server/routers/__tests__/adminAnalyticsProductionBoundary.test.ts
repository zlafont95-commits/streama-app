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
const adminAnalytics = source("server/routers/adminAnalytics.ts");
const paymentHelpers = source("server/db/paymentDb.ts");
const legacySubscription = source("server/routers/paymentSubscriptionFeatures.ts");
const systemSettings = source("client/src/pages/SystemSettings.tsx");

describe("administrator analytics and payment subscription production boundaries", () => {
  it("keeps administrator analytics behind server-side administrator procedures", () => {
    expect(adminAnalytics).toContain("adminProcedure");
    expect(adminAnalytics).not.toContain("protectedProcedure");
  });

  it("uses persisted payment and user tables for administrator metrics", () => {
    expect(adminAnalytics).toContain("from(payments)");
    expect(adminAnalytics).toContain("getSubscriptionDistributionDb");
  });

  it("does not claim a fabricated healthy platform status or uptime percentage", () => {
    expect(adminAnalytics).not.toContain("status: 'healthy'");
    expect(adminAnalytics).not.toContain("uptime: '99.9%'");
  });

  it("reports monitoring as explicitly unavailable until a real provider is configured", () => {
    expect(adminAnalytics).toContain("operationalMonitoringConfigured: false");
    expect(adminAnalytics).toContain("Uptime and service-health telemetry are not configured");
  });

  it("uses a bounded database-backed period for payment trends", () => {
    expect(adminAnalytics).toContain("z.number().int().min(1).max(366)");
    expect(adminAnalytics).toContain("gte(payments.createdAt, reportingWindowStart)");
    expect(adminAnalytics).toContain(".groupBy(payments.status)");
  });

  it("derives payment success rate only from completed and failed payment attempts", () => {
    expect(adminAnalytics).toContain("const attemptedPayments = completedPayments + failedPayments");
    expect(adminAnalytics).toContain("completedPayments / attemptedPayments");
  });

  it("keeps completed revenue in explicit minor-currency units", () => {
    expect(adminAnalytics).toContain("completedRevenueMinor");
    expect(adminAnalytics).toContain("averageDailyCompletedRevenueMinor");
  });

  it("counts only paid-tier accounts whose stored state is active", () => {
    expect(paymentHelpers).toContain("getActivePaidTierAccountCountDb");
    expect(paymentHelpers).toContain("ne(users.subscriptionTier, 'free')");
    expect(paymentHelpers).toContain("eq(users.subscriptionStatus, 'active')");
  });

  it("does not retain a helper that writes a completed payment without provider verification", () => {
    expect(paymentHelpers).not.toContain("createPaymentDb");
    expect(paymentHelpers).not.toContain("status: 'completed'");
  });

  it("does not retain a direct subscription-state mutation helper", () => {
    expect(paymentHelpers).not.toContain("updateUserSubscriptionDb");
  });

  it("keeps the legacy subscription route read-only", () => {
    expect(legacySubscription).toContain("Read-only subscription information");
    expect(legacySubscription).not.toContain("subscribeToPlan");
    expect(legacySubscription).not.toContain("cancelSubscription");
    expect(legacySubscription).not.toContain("createPayment");
  });

  it("explains that provider routers exclusively grant entitlements and persist completed payments", () => {
    expect(legacySubscription).toContain("Provider routers are the sole path");
    expect(legacySubscription).not.toContain("createPaymentDb");
  });

  it("bounds a user payment history page size", () => {
    expect(legacySubscription).toContain("z.number().int().min(1).max(100).default(20)");
  });

  it("does not display monitoring as an asserted service-status claim", () => {
    expect(systemSettings).not.toContain("data?.status");
    expect(systemSettings).toContain("Uptime and service-health telemetry are explicitly unavailable");
    expect(systemSettings).toContain("data?.checkedAt");
  });
});
