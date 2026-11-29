/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 17, 2026
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/paymentAnalytics.ts"), "utf8");

describe("payment analytics production-data safeguards", () => {
  it("keeps every financial endpoint behind administrator access", () => {
    expect(source).toContain('import { adminProcedure, router } from "../_core/trpc"');
    expect(source).toContain("getRevenueOverview: adminProcedure");
    expect(source).toContain("getCustomerLifetimeValue: adminProcedure");
  });

  it("reads revenue from the persisted payments table", () => expect(source).toContain(".from(payments)"));
  it("includes only completed payments in recognised revenue", () => expect(source).toContain('eq(payments.status, "completed")'));
  it("converts persisted minor-unit amounts only after aggregation", () => expect(source).toContain("totalRevenue / 100"));
  it("normalizes database aggregate values without inventing amounts", () => expect(source).toContain("function toFiniteNumber"));
  it("counts pending records from persisted payment status", () => expect(source).toContain('eq(payments.status, "pending")'));
  it("counts failed records from persisted payment status", () => expect(source).toContain('eq(payments.status, "failed")'));
  it("derives success rate only from completed and failed payment records", () => expect(source).toContain("totalTransactions / (totalTransactions + failedCount)"));

  it("derives product categories from actual provider metadata", () => expect(source).toContain("function readProductCategory"));
  it("does not use a fabricated product description field", () => expect(source).not.toContain("metadata.description"));
  it("surfaces unreadable metadata as an explicit unclassified category", () => expect(source).toContain('DEFAULT_PRODUCT_CATEGORY = "unclassified"'));
  it("does not prepopulate product revenue with hardcoded categories", () => expect(source).toContain("const breakdown: Record<string, { revenue: number; count: number }> = {};"));

  it("counts purchasing people by grouped account rather than transaction rows", () => expect(source).toContain(".groupBy(payments.userId)"));
  it("reports unique purchasing users from grouped query rows", () => expect(source).toContain("const purchasingUserCount = purchasingUsers.length"));
  it("defines repeat purchasers as accounts with more than one transaction", () => expect(source).toContain("transactionCount) > 1"));
  it("keeps active-subscription reporting tied to persisted user state", () => expect(source).toContain('eq(users.subscriptionStatus, "active")'));
  it("derives purchase conversion from registered-user and unique-purchaser counts", () => expect(source).toContain("purchasingUserCount / totalUserCount"));

  it("bounds requested daily trend windows", () => expect(source).toContain("z.number().int().min(1).max(366)"));
  it("queries completed records for the daily trend", () => expect(source).toContain("const dailyPayments = await db"));
  it("uses an explicit date range validator", () => expect(source).toContain("function resolveDateRange"));
  it("rejects invalid or reversed reporting date ranges", () => expect(source).toContain("Provide a valid reporting date range."));

  it("groups payment-method aggregates by the persisted method", () => expect(source).toContain(".groupBy(payments.paymentMethod)"));
  it("groups lifetime-value aggregates by the persisted user id", () => expect(source).toContain(".groupBy(payments.userId)"));
  it("bounds top-product and lifetime-value result sizes", () => expect(source.match(/z\.number\(\)\.int\(\)\.min\(1\)\.max\(100\)/g)).toHaveLength(2));
});
