import { creatorCatalogItems } from "../../drizzle/schema";
import { calculateAndValidateSplits, OWNER_EMAIL } from "../creatorApproval";
/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The router intentionally derives charge amounts from the server-owned Stripe catalog.
 * Browser input never controls payable amounts or marks a payment as complete.
 */

import { TRPCError } from "@trpc/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { InsertPayment, notifications, payments, pointsTransactions, users } from "../../drizzle/schema";
import { getDb } from "../db";
import {
  cancelStripeSubscription,
  createStripeCheckoutSession,
  createStripePaymentIntent,
  isSuccessfulCheckoutSession,
  isSuccessfulPaymentIntent,
  retrieveStripeCheckoutSession,
  retrieveStripePaymentIntent,
  STRIPE_PRODUCT_CATALOG,
  StripeProductType,
} from "../stripe";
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

const productTypeSchema = z.enum([
  "subscription_monthly",
  "subscription_yearly",
  "subscription_student",
  "subscription_family",
  "points_package",
]);

function getPublicOrigin(req: { get(name: string): string | undefined; protocol: string }): string {
  const configuredOrigin = process.env.APP_BASE_URL;
  const requestOrigin = req.get("origin");
  const host = req.get("host");
  const candidate = configuredOrigin || requestOrigin || (host ? `${req.protocol}://${host}` : "http://localhost:3000");

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error("Unsupported protocol");
    }
    return parsed.origin;
  } catch {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Unable to determine the application URL for checkout.",
    });
  }
}

function readMetadata(value: string | null): Record<string, string> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function getProductType(metadata: Record<string, string>): StripeProductType | null {
  const type = metadata.productType;
  return type && type in STRIPE_PRODUCT_CATALOG ? (type as StripeProductType) : null;
}

async function fulfillVerifiedPayment({
  db,
  payment,
  userId,
}: {
  db: NonNullable<Awaited<ReturnType<typeof getDb>>>;
  payment: typeof payments.$inferSelect;
  userId: number;
}) {
  if (payment.status === "completed") {
    return { alreadyProcessed: true, success: true };
  }

  const metadata = readMetadata(payment.metadata);
  const productType = getProductType(metadata);
  if (!productType) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "Payment product metadata is invalid." });
  }

  const product = STRIPE_PRODUCT_CATALOG[productType];
  return db.transaction(async tx => {
    // A conditional pending-to-completed transition is the single fulfillment lock.
    const transition = await tx
      .update(payments)
      .set({ status: "completed" })
      .where(and(eq(payments.id, payment.id), eq(payments.status, "pending")));
    if (!(transition as any)[0]?.affectedRows) {
      const current = await tx.select({ status: payments.status }).from(payments).where(eq(payments.id, payment.id)).limit(1);
      if (current[0]?.status === "completed") return { alreadyProcessed: true, success: true };
      throw new TRPCError({ code: "PRECONDITION_FAILED", message: "This Stripe payment is not pending fulfillment." });
    }

    if (productType === "points_package") {
      const pointsAwarded = product.points ?? 0;
      const userUpdate = await tx
        .update(users)
        .set({ points: sql`${users.points} + ${pointsAwarded}` })
        .where(eq(users.id, userId));
      if (!(userUpdate as any)[0]?.affectedRows) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });

      await tx.insert(pointsTransactions).values({
        userId,
        amount: pointsAwarded,
        type: "earned",
        source: "points_purchase",
        description: `Purchased ${pointsAwarded} Streama points`,
        metadata: JSON.stringify({ paymentId: payment.id, productType }),
      });
      return { pointsAwarded, success: true, type: "points" as const };
    }

    if (!product.tier) throw new TRPCError({ code: "BAD_REQUEST", message: "Subscription tier is unavailable." });
    const userUpdate = await tx
      .update(users)
      .set({ subscriptionTier: product.tier, subscriptionStatus: "active" })
      .where(eq(users.id, userId));
    if (!(userUpdate as any)[0]?.affectedRows) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
    await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId, status: "active", source: "verified_provider" }));

    return { subscriptionTier: product.tier, success: true, type: "subscription" as const };
  });
}

export const stripeRouter = router({
  /** Provides the server-owned product catalog for authenticated checkout selection. */
  getCatalog: protectedProcedure.query(() =>
    Object.entries(STRIPE_PRODUCT_CATALOG).map(([productType, product]) => ({
      productType: productType as StripeProductType,
      amount: product.amount,
      currency: product.currency,
      description: product.description,
      mode: product.mode,
      name: product.name,
      points: product.points ?? null,
      recurringInterval: product.recurringInterval ?? null,
    })),
  ),

  /** Returns only safe configuration booleans; no payment secret or account details are exposed. */
  getReadiness: protectedProcedure.query(() => ({
    configured: Boolean(process.env.STRIPE_SECRET_KEY),
    webhookConfigured: Boolean(process.env.STRIPE_WEBHOOK_SECRET),
  })),

  /** Creates a hosted, real Stripe Checkout session from a catalog item. */
  createCheckoutSession: protectedProcedure
    .input(z.object({ productType: productTypeSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

      const origin = getPublicOrigin(ctx.req);
      const product = STRIPE_PRODUCT_CATALOG[input.productType];
      try {
        const session = await createStripeCheckoutSession({
          customerEmail: ctx.user.email,
          productType: input.productType,
          successUrl: `${origin}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${origin}/pricing?checkout=cancelled`,
          userId: ctx.user.id,
        });

        const payment: InsertPayment = {
          userId: ctx.user.id,
          amount: product.amount,
          currency: product.currency.toUpperCase(),
          status: "pending",
          paymentMethod: "stripe",
          subscriptionTier: product.tier,
          stripeSessionId: session.id,
          metadata: JSON.stringify({ productType: input.productType }),
        };
        await db.insert(payments).values(payment);
        return { sessionId: session.id, url: session.url };
      } catch (error) {
        console.error("[Stripe] Hosted checkout creation failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to start Stripe checkout." });
      }
    }),

  /** Creates a real PaymentIntent only for the server-owned points package. */
  createPaymentIntent: protectedProcedure
    .input(z.object({ productType: z.literal("points_package") }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

      const product = STRIPE_PRODUCT_CATALOG[input.productType];
      try {
        const intent = await createStripePaymentIntent({
          customerEmail: ctx.user.email,
          productType: input.productType,
          userId: ctx.user.id,
        });
        if (!intent.client_secret) {
          throw new Error("Stripe did not return a PaymentIntent client secret.");
        }

        const payment: InsertPayment = {
          userId: ctx.user.id,
          amount: product.amount,
          currency: product.currency.toUpperCase(),
          status: "pending",
          paymentMethod: "stripe",
          stripePaymentIntentId: intent.id,
          metadata: JSON.stringify({ productType: input.productType }),
        };
        await db.insert(payments).values(payment);
        return { clientSecret: intent.client_secret, paymentIntentId: intent.id };
      } catch (error) {
        console.error("[Stripe] PaymentIntent creation failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to initialize payment." });
      }
    }),

  /**
   * Confirms server-side Stripe state. This operation never trusts browser-reported payment success.
   * It is idempotent for an already completed local payment record.
   */
  confirmPayment: protectedProcedure
    .input(
      z
        .object({ paymentIntentId: z.string().optional(), sessionId: z.string().optional() })
        .refine(value => Boolean(value.paymentIntentId || value.sessionId), "Provide a Stripe PaymentIntent or Checkout Session ID."),
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

      let verifiedUserId: string | undefined;
      let verifiedPaymentIntentId: string | undefined;
      let verifiedSessionId: string | undefined;
      let verifiedSubscriptionId: string | undefined;

      try {
        if (input.sessionId) {
          const session = await retrieveStripeCheckoutSession(input.sessionId);
          if (!isSuccessfulCheckoutSession(session)) {
            throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Stripe has not completed this checkout session." });
          }
          verifiedUserId = session.metadata?.userId;
          verifiedSessionId = session.id;
          verifiedPaymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
          verifiedSubscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
        } else if (input.paymentIntentId) {
          const intent = await retrieveStripePaymentIntent(input.paymentIntentId);
          if (!isSuccessfulPaymentIntent(intent)) {
            throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Stripe has not completed this payment." });
          }
          verifiedUserId = intent.metadata.userId;
          verifiedPaymentIntentId = intent.id;
        }
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error("[Stripe] Payment verification failed:", error);
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to verify payment with Stripe." });
      }

      if (verifiedUserId !== String(ctx.user.id)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This payment does not belong to the current user." });
      }

      const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id));
      const payment = records.find(record =>
        (verifiedSessionId && record.stripeSessionId === verifiedSessionId) ||
        (verifiedPaymentIntentId && record.stripePaymentIntentId === verifiedPaymentIntentId),
      );
      if (!payment) {
        throw new TRPCError({ code: "NOT_FOUND", message: "No matching pending payment was found." });
      }

      const paymentMetadata = readMetadata(payment.metadata);
      const fulfilledPayment = verifiedSubscriptionId
        ? {
            ...payment,
            metadata: JSON.stringify({ ...paymentMetadata, stripeSubscriptionId: verifiedSubscriptionId }),
          }
        : payment;

      if (verifiedSubscriptionId) {
        await db
          .update(payments)
          .set({ metadata: fulfilledPayment.metadata })
          .where(eq(payments.id, payment.id));
      }

      const fulfillment = await fulfillVerifiedPayment({ db, payment: fulfilledPayment, userId: ctx.user.id });
      if (!("alreadyProcessed" in fulfillment)) {
        emitPaymentInvalidation(ctx.user.id, "verified_provider");
        broadcastAdminAnalyticsInvalidation();
        if (fulfillment.type === "subscription") emitSubscriptionStatusNotificationInvalidation(ctx.user.id);
      }
      return fulfillment;
    }),

  getPaymentHistory: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(100).default(20), offset: z.number().min(0).default(0) }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      return db.select().from(payments).where(eq(payments.userId, ctx.user.id)).limit(input.limit).offset(input.offset);
    }),

  getPaymentDetails: protectedProcedure
    .input(z.object({ paymentId: z.number().int().positive() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
      const result = await db.select().from(payments).where(eq(payments.id, input.paymentId)).limit(1);
      if (!result[0] || result[0].userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Payment record not found." });
      }
      return result[0];
    }),

  cancelSubscription: protectedProcedure.mutation(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

    const records = await db.select().from(payments).where(eq(payments.userId, ctx.user.id));
    const latestSubscription = records
      .filter(record => record.status === "completed" && getProductType(readMetadata(record.metadata))?.startsWith("subscription_"))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
    const subscriptionId = latestSubscription ? readMetadata(latestSubscription.metadata).stripeSubscriptionId : undefined;

    if (!subscriptionId) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message: "No active Stripe subscription record is available to cancel.",
      });
    }

    try {
      await cancelStripeSubscription(subscriptionId);
      await db.transaction(async tx => {
        await tx.update(users).set({ subscriptionStatus: "cancelled" }).where(eq(users.id, ctx.user.id));
        await tx.insert(notifications).values(createSubscriptionStatusNotification({ userId: ctx.user.id, status: "cancelled", source: "provider_subscription_status" }));
      });
      emitPaymentInvalidation(ctx.user.id, "provider_subscription_status");
      broadcastAdminAnalyticsInvalidation();
      emitSubscriptionStatusNotificationInvalidation(ctx.user.id);
      return { cancelAtPeriodEnd: true, success: true };
    } catch (error) {
      console.error("[Stripe] Subscription cancellation failed:", error);
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Unable to cancel the Stripe subscription." });
    }
  }),

  createCreationCheckout: protectedProcedure
    .input(z.object({ creationId: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });

      const [item] = await db
        .select()
        .from(creatorCatalogItems)
        .where(eq(creatorCatalogItems.id, input.creationId))
        .limit(1);

      if (!item || item.moderationStatus !== "approved" || !item.publishedAt) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Creation is not approved for sale." });
      }
      if (!item.priceCents || item.priceCents < 100) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Invalid creation price." });
      }

      const collaborators = item.collaboratorsJson ? JSON.parse(item.collaboratorsJson) : [];
      const splits = calculateAndValidateSplits(item.priceCents, collaborators);
      const origin = getPublicOrigin(ctx.req);

      const session = await createStripeCheckoutSession({
        userId: ctx.user.id,
        userEmail: ctx.user.email ?? undefined,
        productType: "points_package",
        origin,
        customAmountCents: item.priceCents,
        customName: `${item.title} by ${item.creatorName}`,
        metadata: {
          purchaseType: "creator_catalog_item",
          creationId: String(item.id),
          creatorUserId: String(item.ownerId),
          ownerEmail: OWNER_EMAIL,
          ownerCents: String(splits.ownerCents),
          creatorCents: String(splits.creatorCents),
          collaboratorPayouts: JSON.stringify(splits.collaboratorPayouts),
        },
      } as any);

      return {
        url: session.url,
        splits,
      };
    }),

  getSubscriptionStatus: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database unavailable." });
    const result = await db.select().from(users).where(eq(users.id, ctx.user.id)).limit(1);
    if (!result[0]) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
    return {
      expiresAt: result[0].subscriptionExpiresAt,
      status: result[0].subscriptionStatus,
      tier: result[0].subscriptionTier,
    };
  }),
});
