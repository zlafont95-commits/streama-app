/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { afterEach, describe, expect, it, vi } from "vitest";
import { fulfillVerifiedPayment, readPaymentMetadata } from "../paymentFulfillmentService";
import { realtimeManager } from "../realtimeSubscriptions";

function createTransactionMock({
  transitionRows = 1,
  currentStatus = "pending",
  ownerRows = 1,
}: {
  transitionRows?: number;
  currentStatus?: "pending" | "completed" | "failed";
  ownerRows?: number;
} = {}) {
  const updateResults = [{ affectedRows: transitionRows }, { affectedRows: ownerRows }];
  const update = vi.fn(() => ({
    set: vi.fn(() => ({ where: vi.fn(async () => {
      const result = updateResults.shift();
      return result ? [result] : [];
    }) })),
  }));
  const values = vi.fn(async () => undefined);
  const insert = vi.fn(() => ({ values }));
  const limit = vi.fn(async () => [{ status: currentStatus }]);
  const select = vi.fn(() => ({ from: vi.fn(() => ({ where: vi.fn(() => ({ limit })) })) }));
  const tx = { update, insert, select };
  const transaction = vi.fn(async (callback: (transaction: typeof tx) => unknown) => callback(tx));

  return { db: { transaction } as never, insert, limit, select, transaction, update, values };
}

function payment({
  id = 101,
  status = "pending",
  metadata = JSON.stringify({ productType: "points_package" }),
  paymentMethod = "stripe",
}: {
  id?: number;
  status?: "pending" | "completed" | "failed";
  metadata?: string | null;
  paymentMethod?: string;
} = {}) {
  return { id, status, metadata, paymentMethod } as Parameters<typeof fulfillVerifiedPayment>[0]["payment"];
}

describe("payment fulfillment service", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("parses only valid object metadata", () => {
    expect(readPaymentMetadata(null)).toEqual({});
    expect(readPaymentMetadata("not-json")).toEqual({});
    expect(readPaymentMetadata(JSON.stringify(["points_package"]))).toEqual(["points_package"]);
    expect(readPaymentMetadata(JSON.stringify({ productType: "points_package" }))).toEqual({ productType: "points_package" });
  });

  it("does not open a transaction for an already-completed provider payment", async () => {
    const fixture = createTransactionMock();

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment({ status: "completed" }), userId: 7 })).resolves.toEqual({
      alreadyProcessed: true,
      success: true,
    });
    expect(fixture.transaction).not.toHaveBeenCalled();
  });

  it("rejects invalid product metadata before changing payment state", async () => {
    const fixture = createTransactionMock();

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment({ metadata: "{}" }), userId: 7 })).rejects.toThrow(
      "Payment product metadata is invalid.",
    );
    expect(fixture.transaction).not.toHaveBeenCalled();
  });

  it("atomically completes a verified point purchase, increments the owner balance, and writes its ledger entry", async () => {
    const fixture = createTransactionMock();

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment(), userId: 7 })).resolves.toEqual({
      pointsAwarded: 1000,
      success: true,
      type: "points",
    });
    expect(fixture.update).toHaveBeenCalledTimes(2);
    expect(fixture.insert).toHaveBeenCalledTimes(1);
    expect(fixture.values).toHaveBeenCalledWith(expect.objectContaining({
      amount: 1000,
      metadata: JSON.stringify({ paymentId: 101, provider: "stripe" }),
      source: "points_purchase",
      type: "earned",
      userId: 7,
    }));
  });

  it("emits only compact private payment and points invalidations after a newly fulfilled point purchase", async () => {
    const fixture = createTransactionMock();
    const sendToUser = vi.spyOn(realtimeManager, "sendToUser");
    const broadcast = vi.spyOn(realtimeManager, "broadcast");

    await fulfillVerifiedPayment({ db: fixture.db, payment: payment(), userId: 7 });

    expect(sendToUser).toHaveBeenCalledWith("7", {
      type: "payment",
      action: "completed",
      data: { source: "verified_provider" },
    });
    expect(sendToUser).toHaveBeenCalledWith("7", {
      type: "points",
      action: "changed",
      data: { source: "verified_payment" },
    });
    expect(broadcast).toHaveBeenCalledWith("admin:analytics", {
      type: "analytics",
      action: "updated",
      data: { source: "verified_payment" },
    });
  });

  it("treats a concurrently completed payment as idempotent without granting the account twice", async () => {
    const fixture = createTransactionMock({ transitionRows: 0, currentStatus: "completed" });

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment(), userId: 7 })).resolves.toEqual({
      alreadyProcessed: true,
      success: true,
    });
    expect(fixture.update).toHaveBeenCalledTimes(1);
    expect(fixture.insert).not.toHaveBeenCalled();
  });

  it("activates only the server-owned subscription tier, persists its status notice, and does not generate points", async () => {
    const fixture = createTransactionMock();

    await expect(fulfillVerifiedPayment({
      db: fixture.db,
      payment: payment({ metadata: JSON.stringify({ productType: "subscription_monthly" }) }),
      userId: 7,
    })).resolves.toEqual({ subscriptionTier: "premium_monthly", success: true, type: "subscription" });
    expect(fixture.update).toHaveBeenCalledTimes(2);
    expect(fixture.insert).toHaveBeenCalledTimes(1);
    expect(fixture.values).toHaveBeenCalledWith(expect.objectContaining({
      actionUrl: "/subscription",
      title: "Subscription active",
      type: "system_alert",
      userId: 7,
    }));
  });

  it.each([
    ["subscription_student", "student"],
    ["subscription_monthly", "premium_monthly"],
    ["subscription_yearly", "premium_yearly"],
    ["subscription_family", "family"],
  ] as const)("activates the server-owned %s tier and emits only private completion signals", async (productType, expectedTier) => {
    const fixture = createTransactionMock();
    const sendToUser = vi.spyOn(realtimeManager, "sendToUser");
    const broadcast = vi.spyOn(realtimeManager, "broadcast");

    await expect(fulfillVerifiedPayment({
      db: fixture.db,
      payment: payment({ metadata: JSON.stringify({ productType }) }),
      userId: 7,
    })).resolves.toEqual({ subscriptionTier: expectedTier, success: true, type: "subscription" });

    expect(sendToUser).toHaveBeenCalledWith("7", {
      type: "payment",
      action: "completed",
      data: { source: "verified_provider" },
    });
    expect(sendToUser).toHaveBeenCalledWith("7", {
      type: "notification",
      action: "created",
      data: { source: "subscription_status" },
    });
    expect(sendToUser).not.toHaveBeenCalledWith("7", expect.objectContaining({ type: "points" }));
    expect(broadcast).toHaveBeenCalledWith("admin:analytics", {
      type: "analytics",
      action: "updated",
      data: { source: "verified_payment" },
    });
  });

  it.each(["pending", "failed"] as const)("fails closed without any realtime signal when an unchanged transition remains %s", async currentStatus => {
    const fixture = createTransactionMock({ transitionRows: 0, currentStatus });
    const sendToUser = vi.spyOn(realtimeManager, "sendToUser");
    const broadcast = vi.spyOn(realtimeManager, "broadcast");

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment(), userId: 7 })).rejects.toThrow(
      "Payment is not pending fulfillment.",
    );

    expect(sendToUser).not.toHaveBeenCalled();
    expect(broadcast).not.toHaveBeenCalled();
    expect(fixture.insert).not.toHaveBeenCalled();
  });

  it("fails closed when the verified payment owner cannot be updated", async () => {
    const fixture = createTransactionMock({ ownerRows: 0 });
    const sendToUser = vi.spyOn(realtimeManager, "sendToUser");
    const broadcast = vi.spyOn(realtimeManager, "broadcast");

    await expect(fulfillVerifiedPayment({ db: fixture.db, payment: payment(), userId: 404 })).rejects.toThrow(
      "Payment owner was not found.",
    );
    expect(fixture.insert).not.toHaveBeenCalled();
    expect(sendToUser).not.toHaveBeenCalled();
    expect(broadcast).not.toHaveBeenCalled();
  });
});
