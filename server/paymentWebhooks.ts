/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import type { Express, Request, Response } from "express";
import express from "express";
import type Stripe from "stripe";
import { and, eq } from "drizzle-orm";
import { notifications, payments, users } from "../drizzle/schema";
import { getDb } from "./db";
import { verifyPayPalWebhook } from "./paypal";
import { verifyWebhookSignature } from "./stripe";
import { fulfillVerifiedPayment, readPaymentMetadata } from "./services/paymentFulfillmentService";
import { realtimeManager } from "./services/realtimeSubscriptions";

function emitPaymentInvalidation(userId: number, source: "verified_provider" | "provider_subscription_status") {
  realtimeManager.sendToUser(String(userId), {
    type: "payment",
    action: "updated",
    data: { source },
  });
}

function parseUserId(value: string | undefined): number | null {
  const userId = Number(value);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

function parsePayPalCustomId(value: unknown): number | null {
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value) as { userId?: number };
    const userId = parsed.userId;
    return typeof userId === "number" && Number.isSafeInteger(userId) && userId > 0 ? userId : null;
  } catch {
    return null;
  }
}

async function findPaymentForStripe(userId: number, identifiers: { paymentIntentId?: string; sessionId?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable.");
  const records = await db.select().from(payments).where(eq(payments.userId, userId));
  const payment = records.find(record =>
    (identifiers.sessionId && record.stripeSessionId === identifiers.sessionId) ||
    (identifiers.paymentIntentId && record.stripePaymentIntentId === identifiers.paymentIntentId),
  );
  return { db, payment };
}

async function findPaymentForPayPal(userId: number, identifiers: { orderId?: string; subscriptionId?: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable.");
  const records = await db.select().from(payments).where(eq(payments.userId, userId));
  const payment = records.find(record => {
    const metadata = readPaymentMetadata(record.metadata);
    return (
      (identifiers.orderId && metadata.paypalOrderId === identifiers.orderId) ||
      (identifiers.subscriptionId && metadata.paypalSubscriptionId === identifiers.subscriptionId)
    );
  });
  return { db, payment };
}

async function failPendingStripePayment(
  userId: number,
  identifiers: { paymentIntentId?: string; sessionId?: string },
  source: "stripe_payment_intent_failed" | "stripe_checkout_expired",
) {
  const { db, payment } = await findPaymentForStripe(userId, identifiers);
  if (!payment) throw new Error("No local payment matches this Stripe failure event.");

  const transitioned = await db.transaction(async tx => {
    const updateResult = await tx
      .update(payments)
      .set({ status: "failed" })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")));

    if (!(updateResult as any)[0]?.affectedRows) return false;

    await tx.insert(notifications).values({
      userId,
      type: "system_alert",
      title: "Payment not completed",
      message: "Your Stripe payment could not be completed. No entitlement was granted.",
      actionUrl: "/payment-history",
      metadata: JSON.stringify({ source, status: "failed" }),
    });
    return true;
  });

  if (!transitioned) return false;

  emitPaymentInvalidation(userId, "verified_provider");
  realtimeManager.sendToUser(String(userId), {
    type: "notification",
    action: "created",
    data: { source: "provider_payment_failure" },
  });
  return true;
}

async function handleStripeEvent(event: Stripe.Event) {
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = parseUserId(session.metadata?.userId);
    if (!userId) throw new Error("Stripe checkout event has no valid user metadata.");
    const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    const { db, payment } = await findPaymentForStripe(userId, { paymentIntentId, sessionId: session.id });
    if (!payment) throw new Error("No local payment matches this Stripe Checkout Session.");
    await fulfillVerifiedPayment({ db, payment, userId });
    return;
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const userId = parseUserId(intent.metadata.userId);
    if (!userId) throw new Error("Stripe PaymentIntent event has no valid user metadata.");
    const { db, payment } = await findPaymentForStripe(userId, { paymentIntentId: intent.id });
    if (!payment) throw new Error("No local payment matches this Stripe PaymentIntent.");
    await fulfillVerifiedPayment({ db, payment, userId });
    return;
  }

  if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const userId = parseUserId(intent.metadata.userId);
    if (!userId) throw new Error("Stripe failed PaymentIntent event has no valid user metadata.");
    await failPendingStripePayment(userId, { paymentIntentId: intent.id }, "stripe_payment_intent_failed");
    return;
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = parseUserId(session.metadata?.userId);
    if (!userId) throw new Error("Stripe expired checkout event has no valid user metadata.");
    await failPendingStripePayment(userId, { sessionId: session.id }, "stripe_checkout_expired");
    return;
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;
    const userId = parseUserId(subscription.metadata.userId);
    if (!userId) throw new Error("Stripe subscription event has no valid user metadata.");
    const db = await getDb();
    if (!db) throw new Error("Database unavailable.");
    await db.update(users).set({ subscriptionStatus: "cancelled" }).where(eq(users.id, userId));
    emitPaymentInvalidation(userId, "provider_subscription_status");
  }
}

async function handlePayPalEvent(event: Record<string, unknown>) {
  const eventType = event.event_type;
  const resource = (event.resource ?? {}) as Record<string, unknown>;
  const customId = resource.custom_id;
  const userId = parsePayPalCustomId(customId);
  if (!userId) throw new Error("PayPal webhook has no valid custom user identifier.");

  if (eventType === "PAYMENT.CAPTURE.COMPLETED") {
    const supplementary = (resource.supplementary_data ?? {}) as { related_ids?: { order_id?: string } };
    const orderId = supplementary.related_ids?.order_id;
    if (!orderId) throw new Error("PayPal capture webhook has no related order identifier.");
    const { db, payment } = await findPaymentForPayPal(userId, { orderId });
    if (!payment) throw new Error("No local payment matches this PayPal order.");
    await fulfillVerifiedPayment({ db, payment, userId });
    return;
  }

  if (eventType === "BILLING.SUBSCRIPTION.ACTIVATED") {
    const subscriptionId = typeof resource.id === "string" ? resource.id : undefined;
    if (!subscriptionId) throw new Error("PayPal subscription webhook has no subscription identifier.");
    const { db, payment } = await findPaymentForPayPal(userId, { subscriptionId });
    if (!payment) throw new Error("No local payment matches this PayPal subscription.");
    await fulfillVerifiedPayment({ db, payment, userId });
    return;
  }

  if (eventType === "BILLING.SUBSCRIPTION.CANCELLED") {
    const db = await getDb();
    if (!db) throw new Error("Database unavailable.");
    await db.update(users).set({ subscriptionStatus: "cancelled" }).where(eq(users.id, userId));
    emitPaymentInvalidation(userId, "provider_subscription_status");
  }
}

function requestHeaders(request: Request): Record<string, string | undefined> {
  return Object.fromEntries(
    Object.entries(request.headers).map(([name, value]) => [name.toLowerCase(), Array.isArray(value) ? value[0] : value]),
  );
}

export function registerPaymentWebhookRoutes(app: Express) {
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req: Request, res: Response) => {
    const signature = req.header("stripe-signature");
    if (!signature || !Buffer.isBuffer(req.body)) {
      res.status(400).send("Missing Stripe signature or raw request body.");
      return;
    }

    try {
      const event = verifyWebhookSignature(req.body, signature);
      await handleStripeEvent(event);
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("[StripeWebhook] Rejected event:", error);
      res.status(400).send("Stripe webhook verification failed.");
    }
  });

  app.post("/api/paypal/webhook", express.json({ limit: "1mb" }), async (req: Request, res: Response) => {
    try {
      const verified = await verifyPayPalWebhook(req.body, requestHeaders(req));
      if (!verified) {
        res.status(400).send("PayPal webhook verification failed.");
        return;
      }
      await handlePayPalEvent(req.body as Record<string, unknown>);
      res.status(200).json({ received: true });
    } catch (error) {
      console.error("[PayPalWebhook] Rejected event:", error);
      res.status(400).send("PayPal webhook processing failed.");
    }
  });
}
