/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Unauthorized access, use, modification, reproduction, or distribution is prohibited
 * without explicit written permission from Zachary Lafontaine.
 *
 * For licensing inquiries, contact: zlafont95@gmail.com
 * Last Updated: August 16, 2026
 */

import { router, protectedProcedure } from "../_core/trpc";
import { getAllSubscriptionPlans, getDb, getUserById } from "../db";
import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { notifications, payments, users } from "../../drizzle/schema";
import { cancelPayPalSubscription } from "../paypal";
import { cancelStripeSubscription } from "../stripe";
import { broadcastAdminAnalyticsInvalidation, realtimeManager } from "../services/realtimeSubscriptions";
import { createSubscriptionStatusNotification, emitSubscriptionStatusNotificationInvalidation } from "../services/subscriptionStatusNotifications";

type ProviderSubscription = {
  provider: "paypal" | "stripe";
  subscriptionId: string;
};

function readMetadata(value: string | null): Record<string, unknown> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

async function getCurrentProviderSubscription(userId: number): Promise<ProviderSubscription | null> {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
  const records = await db.select({ status: payments.status, subscriptionTier: payments.subscriptionTier, metadata: payments.metadata, createdAt: payments.createdAt }).from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.createdAt));
  for (const record of records) {
    if (record.status !== "completed" || !record.subscriptionTier) continue;
    const metadata = readMetadata(record.metadata);
    if (typeof metadata.stripeSubscriptionId === "string" && metadata.stripeSubscriptionId) return { provider: "stripe", subscriptionId: metadata.stripeSubscriptionId };
    if (typeof metadata.paypalSubscriptionId === "string" && metadata.paypalSubscriptionId) return { provider: "paypal", subscriptionId: metadata.paypalSubscriptionId };
  }
  return null;
}

/**
 * Read-only legacy subscription information.
 *
 * Stripe and PayPal provider routers exclusively initiate checkout, verify provider
 * completion, change provider-managed subscriptions, and grant paid entitlements.
 */
export const subscriptionRouter = router({
  getPlans: protectedProcedure.query(async () => getAllSubscriptionPlans()),

  getStatus: protectedProcedure.query(async ({ ctx }) => {
    const user = await getUserById(ctx.user.id);
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    const providerSubscription = await getCurrentProviderSubscription(ctx.user.id);

    return {
      tier: user.subscriptionTier,
      status: user.subscriptionStatus,
      expiresAt: user.subscriptionExpiresAt,
      points: user.points,
      provider: providerSubscription?.provider ?? null,
    };
  }),

  cancelProviderSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const user = await getUserById(ctx.user.id);
    if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
    if (user.subscriptionStatus !== "active") throw new TRPCError({ code: "PRECONDITION_FAILED", message: "There is no active subscription to cancel." });
    const providerSubscription = await getCurrentProviderSubscription(ctx.user.id);
    if (!providerSubscription) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "No provider subscription record is available to cancel." });

    try {
      if (providerSubscription.provider === "stripe") await cancelStripeSubscription(providerSubscription.subscriptionId);
      else await cancelPayPalSubscription(providerSubscription.subscriptionId, "Cancelled from Streama subscription manager.");
      await db.transaction(async tx => {
        await tx.update(users).set({ subscriptionStatus: "cancelled" }).where(eq(users.id, ctx.user.id));
        await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId: ctx.user.id, status: "cancelled", source: "provider_subscription_status" }));
      });
      realtimeManager.sendToUser(String(ctx.user.id), {
        type: "payment",
        action: "updated",
        data: { source: "provider_subscription_status" },
      });
      broadcastAdminAnalyticsInvalidation();
      emitSubscriptionStatusNotificationInvalidation(ctx.user.id);
      return { success: true, provider: providerSubscription.provider } as const;
    } catch (error) {
      console.error("[Subscription] Provider cancellation failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The provider could not cancel this subscription." });
    }
  }),
});
