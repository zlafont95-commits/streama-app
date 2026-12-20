/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * PayPal payment records are fulfilled only after the PayPal API reports a completed
 * capture or an active billing subscription. Browser-provided amounts are never trusted.
 */

import { TRPCError } from "@trpc/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { InsertPayment, notifications, payments, pointsTransactions, users } from "../../drizzle/schema";
import { getDb } from "../db";
import {
  cancelPayPalSubscription,
  capturePayPalOrder,
  createPayPalOrder,
  createPayPalSubscription,
  getPayPalOrderDetails,
  getPayPalSubscriptionDetails,
  refundPayPalPayment,
} from "../paypal";
import { protectedProcedure, router } from "../_core/trpc";
import { broadcastAdminAnalyticsInvalidation, realtimeManager } from "../services/realtimeSubscriptions";
import { createSubscriptionStatusNotification, emitSubscriptionStatusNotificationInvalidation } from "../services/subscriptionStatusNotifications";

function emitPaymentInvalidation(userId: number, source: "verified_provider" | "provider_subscription_status") {
  realtimeManager.sendToUser(String(userId), {
    type: "payment",
    action: "updated",
    data: { source },
  });
}

const orderProducts = {
  points_package: { amount: 999, description: "1,000 Streama reward points", points: 1000 },
} as const;

const subscriptionProducts = {
  subscription_family: { amount: 1499, envKey: "PAYPAL_PLAN_FAMILY", tier: "family" },
  subscription_monthly: { amount: 919, envKey: "PAYPAL_PLAN_MONTHLY", tier: "premium_monthly" },
  subscription_student: { amount: 499, envKey: "PAYPAL_PLAN_STUDENT", tier: "student" },
  subscription_yearly: { amount: 8919, envKey: "PAYPAL_PLAN_YEARLY", tier: "premium_yearly" },
} as const;

type OrderProductType = keyof typeof orderProducts;
type SubscriptionProductType = keyof typeof subscriptionProducts;

function readMetadata(value: string | null): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function getPublicOrigin(req: { get(name: string): string | undefined; protocol: string }): string {
  const candidate = process.env.APP_BASE_URL || req.get("origin") || (req.get("host") ? `${req.protocol}://${req.get("host")}` : "http://localhost:3000");
  try {
    return new URL(candidate).origin;
  } catch {
    throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to determine the application URL for PayPal." });
  }
}

async function awardPointsForCompletedOrder(
  db: NonNullable<Awaited<ReturnType<typeof getDb>>>,
  payment: typeof payments.$inferSelect,
  userId: number,
) {
  if (payment.status === "completed") return { alreadyProcessed: true, success: true };
  const productType = readMetadata(payment.metadata).productType as OrderProductType;
  const product = orderProducts[productType];
  if (!product) throw new TRPCError({ code: "BAD_REQUEST", message: "Unrecognized PayPal product." });

  return db.transaction(async tx => {
    // The pending-to-completed transition is the fulfillment lock. A repeated
    // browser callback cannot insert another points transaction after it wins once.
    const transition = await tx
      .update(payments)
      .set({ status: "completed" })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")));

    if (!(transition as any)[0]?.affectedRows) {
      const current = await tx.select({ status: payments.status }).from(payments).where(eq(payments.id, payment.id)).limit(1);
      if (current[0]?.status === "completed") return { alreadyProcessed: true, success: true };
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "This PayPal payment is not pending fulfillment." });
    }

    const userUpdate = await tx
      .update(users)
      .set({ points: sql`${users.points} + ${product.points}` })
      .where(eq(users.id, userId));
    if (!(userUpdate as any)[0]?.affectedRows) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });

    await tx.insert(pointsTransactions).values({
      userId,
      amount: product.points,
      type: "earned",
      source: "points_purchase",
      description: `Purchased ${product.points} Streama points through PayPal`,
      metadata: JSON.stringify({ paymentId: payment.id, provider: "paypal" }),
    });
    return { pointsAwarded: product.points, success: true };
  });
}

export const paypalRouter = router({
  /** Returns safe capability flags so the checkout UI does not attempt an incomplete provider flow. */
  getReadiness: protectedProcedure.query(() => {
    const credentialsConfigured = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
    const subscriptionProductsReady = Object.fromEntries(
      Object.entries(subscriptionProducts).map(([productType, product]) => [productType, Boolean(process.env[product.envKey])]),
    ) as Record<SubscriptionProductType, boolean>;

    return {
      credentialsConfigured,
      orderReady: credentialsConfigured,
      subscriptionProductsReady,
    };
  }),

  /** Create a PayPal REST Order for a server-priced one-time purchase. */
  createPayment: protectedProcedure
    .input(z.object({ productType: z.literal("points_package") }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const product = orderProducts[input.productType];
      const origin = getPublicOrigin(ctx.req);
      try {
        const order = await createPayPalOrder({
          amount: product.amount,
          cancelUrl: `${origin}/pricing?paypal=cancelled`,
          currency: "USD",
          description: product.description,
          returnUrl: `${origin}/payment/success?provider=paypal&order_id={order_id}`,
          tier: input.productType,
          userId: ctx.user.id,
        });
        if (!order.approvalUrl) throw new Error("PayPal did not return an approval URL.");
        const payment: InsertPayment = {
          userId: ctx.user.id,
          amount: product.amount,
          currency: "USD",
          status: "pending",
          paymentMethod: "paypal",
          metadata: JSON.stringify({ paypalOrderId: order.orderId, productType: input.productType }),
        };
        await db.insert(payments).values(payment);
        return { approvalUrl: order.approvalUrl, orderId: order.orderId };
      } catch (error) {
        console.error("[PayPal] Order creation failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to start PayPal checkout." });
      }
    }),

  /** Capture an approved PayPal order and fulfill it only when PayPal returns COMPLETED. */
  capturePayment: protectedProcedure
    .input(z.object({ orderId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id));
      const payment = records.find(record => readMetadata(record.metadata).paypalOrderId === input.orderId);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "PayPal order was not found for this user." });

      try {
        const captured = await capturePayPalOrder(input.orderId);
        if (captured.status !== "COMPLETED") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "PayPal has not completed this payment." });
        }
        const fulfillment = await awardPointsForCompletedOrder(db, payment, ctx.user.id);
        if (!("alreadyProcessed" in fulfillment)) {
          emitPaymentInvalidation(ctx.user.id, "verified_provider");
          broadcastAdminAnalyticsInvalidation();
        }
        return fulfillment;
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[PayPal] Order capture failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to capture PayPal payment." });
      }
    }),

  /** Create a real PayPal Billing Subscription when a matching PayPal plan ID is configured. */
  createSubscriptionPayment: protectedProcedure
    .input(z.object({ productType: z.enum(["subscription_monthly", "subscription_yearly", "subscription_student", "subscription_family"]) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const product = subscriptionProducts[input.productType as SubscriptionProductType];
      const planId = process.env[product.envKey];
      if (!planId) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: `PayPal plan is not configured for ${input.productType}.`,
        });
      }

      const origin = getPublicOrigin(ctx.req);
      try {
        const subscription = await createPayPalSubscription({
          cancelUrl: `${origin}/pricing?paypal=cancelled`,
          planId,
          returnUrl: `${origin}/payment/success?provider=paypal&subscription_id={subscription_id}`,
          tier: input.productType,
          userId: ctx.user.id,
        });
        if (!subscription.approvalUrl) throw new Error("PayPal did not return a subscription approval URL.");
        await db.insert(payments).values({
          userId: ctx.user.id,
          amount: product.amount,
          currency: "USD",
          status: "pending",
          paymentMethod: "paypal",
          subscriptionTier: product.tier,
          metadata: JSON.stringify({ paypalSubscriptionId: subscription.subscriptionId, productType: input.productType }),
        });
        return { approvalUrl: subscription.approvalUrl, subscriptionId: subscription.subscriptionId };
      } catch (error) {
        console.error("[PayPal] Subscription creation failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to start PayPal subscription checkout." });
      }
    }),

  /** Verify PayPal subscription status before enabling local membership. */
  approveSubscription: protectedProcedure
    .input(z.object({ subscriptionId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id));
      const payment = records.find(record => readMetadata(record.metadata).paypalSubscriptionId === input.subscriptionId);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "PayPal subscription was not found for this user." });
      const metadata = readMetadata(payment.metadata);
      const product = subscriptionProducts[metadata.productType as SubscriptionProductType];
      if (!product) throw new TRPCError({ code: "BAD_REQUEST", message: "Unrecognized PayPal subscription product." });

      try {
        const subscription = await getPayPalSubscriptionDetails(input.subscriptionId);
        if (subscription.status !== "ACTIVE") {
          throw new TRPCError({ code: "PRECONDITION_FAILED", message: "PayPal subscription is not active." });
        }
        if (payment.status !== "completed") {
          const user = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
          if (!user[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
          await db.transaction(async tx => {
            await tx.update(payments).set({ status: "completed" }).where(eq(payments.id, payment.id));
            await tx.update(users).set({ subscriptionTier: product.tier, subscriptionStatus: "active" }).where(eq(users.id, ctx.user.id));
            await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId: ctx.user.id, status: "active", source: "verified_provider" }));
          });
          emitPaymentInvalidation(ctx.user.id, "verified_provider");
          broadcastAdminAnalyticsInvalidation();
          emitSubscriptionStatusNotificationInvalidation(ctx.user.id);
        }
        return { success: true, subscriptionTier: product.tier };
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[PayPal] Subscription verification failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to verify PayPal subscription." });
      }
    }),

  getPaymentDetails: protectedProcedure
    .input(z.object({ orderId: z.string().min(1) }))
    .query(async ({ ctx, input }) => {
      const details = await getPayPalOrderDetails(input.orderId);
      const customId = details.purchase_units?.[0]?.custom_id;
      if (!customId || !customId.includes(`"userId":${ctx.user.id}`)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This PayPal order does not belong to the current user." });
      }
      return details;
    }),

  cancelSubscription: protectedProcedure
    .input(z.object({ subscriptionId: z.string().min(1), reason: z.string().max(250).optional() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id));
      const payment = records.find(record => readMetadata(record.metadata).paypalSubscriptionId === input.subscriptionId);
      if (!payment) throw new TRPCError({ code: "NOT_FOUND", message: "PayPal subscription was not found for this user." });
      await cancelPayPalSubscription(input.subscriptionId, input.reason);
      await db.transaction(async tx => {
        await tx.update(users).set({ subscriptionStatus: "cancelled" }).where(eq(users.id, ctx.user.id));
        await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId: ctx.user.id, status: "cancelled", source: "provider_subscription_status" }));
      });
      emitPaymentInvalidation(ctx.user.id, "provider_subscription_status");
      broadcastAdminAnalyticsInvalidation();
      emitSubscriptionStatusNotificationInvalidation(ctx.user.id);
      return { success: true };
    }),

  getPaymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().int().min(1).max(100).default(50) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id)).limit(input.limit);
      return records.filter(record => record.paymentMethod === "paypal");
    }),

  refundPayment: protectedProcedure
    .input(z.object({ captureId: z.string().min(1), amount: z.number().int().positive().optional() }))
    .mutation(async ({ input }) => {
      try {
        const refund = await refundPayPalPayment(input.captureId, input.amount);
        return { refundId: refund.id, status: refund.status, success: true };
      } catch (error) {
        console.error("[PayPal] Refund failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to refund PayPal payment." });
      }
    }),
});
