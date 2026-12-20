/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Webhooks call this service only after their provider signature has been verified.
 * The conditional pending-to-completed update is the sole fulfillment lock: repeated
 * provider delivery cannot grant points or entitlements more than once.
 */

import { and, eq, sql } from "drizzle-orm";
import { notifications, payments, pointsTransactions, users } from "../../drizzle/schema";
import { getDb } from "../db";
import { broadcastAdminAnalyticsInvalidation, realtimeManager } from "./realtimeSubscriptions";
import { createSubscriptionStatusNotification, emitSubscriptionStatusNotificationInvalidation } from "./subscriptionStatusNotifications";
import { STRIPE_PRODUCT_CATALOG, StripeProductType } from "../stripe";

type Database = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type PaymentRecord = typeof payments.$inferSelect;

export function readPaymentMetadata(value: string | null): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function getProductType(metadata: Record<string, string>): StripeProductType | null {
  const type = metadata.productType;
  return type && type in STRIPE_PRODUCT_CATALOG ? (type as StripeProductType) : null;
}

/**
 * Applies local entitlements only after a signed webhook or provider API lookup.
 * Subscription purchases intentionally do not generate bonus points: a future
 * verified reward program must own any such grant independently.
 */
export async function fulfillVerifiedPayment({
  db,
  payment,
  userId,
}: {
  db: Database;
  payment: PaymentRecord;
  userId: number;
}) {
  if (payment.status === "completed") return { alreadyProcessed: true, success: true };

  const productType = getProductType(readPaymentMetadata(payment.metadata));
  if (!productType) throw new Error("Payment product metadata is invalid.");
  const product = STRIPE_PRODUCT_CATALOG[productType];

  const fulfillment = await db.transaction(async tx => {
    const transition = await tx
      .update(payments)
      .set({ status: "completed" })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")));
    if (!(transition as any)[0]?.affectedRows) {
      const current = await tx.select({ status: payments.status }).from(payments).where(eq(payments.id, payment.id)).limit(1);
      if (current[0]?.status === "completed") return { alreadyProcessed: true, success: true };
      throw new Error("Payment is not pending fulfillment.");
    }

    if (productType === "points_package") {
      const pointsAwarded = product.points ?? 0;
      const userUpdate = await tx
        .update(users)
        .set({ points: sql`${users.points} + ${pointsAwarded}` })
        .where(eq(users.id, userId));
      if (!(userUpdate as any)[0]?.affectedRows) throw new Error("Payment owner was not found.");

      await tx.insert(pointsTransactions).values({
        userId,
        amount: pointsAwarded,
        type: "earned",
        source: "points_purchase",
        description: `Purchased ${pointsAwarded} Streama points`,
        metadata: JSON.stringify({ paymentId: payment.id, provider: payment.paymentMethod }),
      });
      return { pointsAwarded, success: true, type: "points" as const };
    }

    if (!product.tier) throw new Error("Subscription product has no entitlement tier.");
    const userUpdate = await tx
      .update(users)
      .set({ subscriptionTier: product.tier, subscriptionStatus: "active" })
      .where(eq(users.id, userId));
    if (!(userUpdate as any)[0]?.affectedRows) throw new Error("Payment owner was not found.");
    await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId, status: "active", source: "verified_provider" }));

    return { subscriptionTier: product.tier, success: true, type: "subscription" as const };
  });
  if (!("alreadyProcessed" in fulfillment)) {
    realtimeManager.sendToUser(String(userId), {
      type: "payment",
      action: "completed",
      data: { source: "verified_provider" },
    });
    broadcastAdminAnalyticsInvalidation();
  }
  if ("pointsAwarded" in fulfillment) realtimeManager.sendToUser(String(userId), { type: "points", action: "changed", data: { source: "verified_payment" } });
  if ("type" in fulfillment && fulfillment.type === "subscription") emitSubscriptionStatusNotificationInvalidation(userId);
  return fulfillment;
}
