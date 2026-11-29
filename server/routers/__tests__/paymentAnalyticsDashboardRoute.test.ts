/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("PaymentAnalyticsDashboard route", () => {
  const router = projectFile("server/routers/paymentAnalytics.ts");
  const page = projectFile("client/src/pages/PaymentAnalyticsDashboard.tsx");

  it("keeps all aggregate payment analytics behind server-side administrator access", () => {
    expect(router).toContain('import { adminProcedure, router } from "../_core/trpc"');
    expect(router).toContain("getRevenueOverview: adminProcedure");
    expect(router).toContain("getPaymentMethodDistribution: adminProcedure");
    expect(router).toContain("getCustomerLifetimeValue: adminProcedure");
    expect(router).not.toContain("getRevenueOverview: protectedProcedure");
  });

  it("uses the live analytics queries instead of a placeholder content grid", () => {
    expect(page).toContain("trpc.paymentAnalytics.getRevenueOverview.useQuery");
    expect(page).toContain("trpc.paymentAnalytics.getRevenueByProductType.useQuery");
    expect(page).toContain("trpc.paymentAnalytics.getConversionMetrics.useQuery");
    expect(page).toContain("trpc.paymentAnalytics.getDailyRevenueTrend.useQuery");
    expect(page).toContain("trpc.paymentAnalytics.getPaymentMethodDistribution.useQuery");
    expect(page).not.toContain("Using mock data instead");
  });

  it("handles non-administrators without exposing aggregate business data", () => {
    expect(page).toContain('user?.role === "admin"');
    expect(page).toContain("Administrator access required");
    expect(page).toContain("This administrative view is role-gated on the server");
  });
});
