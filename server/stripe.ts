/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This module performs server-side Stripe operations only. Never expose the secret key
 * or construct payment-success state from browser-provided data.
 */

import Stripe from "stripe";

export type StripeProductType =
  | "subscription_monthly"
  | "subscription_yearly"
  | "subscription_student"
  | "subscription_family"
  | "points_package";

export interface StripeProduct {
  amount: number;
  currency: "usd";
  description: string;
  mode: "payment" | "subscription";
  name: string;
  points?: number;
  recurringInterval?: "month" | "year";
  tier?: "premium_monthly" | "premium_yearly" | "student" | "family";
}

/**
 * Server-owned amounts prevent an authenticated client from choosing its own charge total.
 * Replace values through a reviewed catalog change, not browser input.
 */
export const STRIPE_PRODUCT_CATALOG: Record<StripeProductType, StripeProduct> = {
  subscription_monthly: {
    amount: 919,
    currency: "usd",
    description: "Streama Premium monthly subscription",
    mode: "subscription",
    name: "Streama Premium Monthly",
    recurringInterval: "month",
    tier: "premium_monthly",
  },
  subscription_yearly: {
    amount: 8919,
    currency: "usd",
    description: "Streama Premium annual subscription",
    mode: "subscription",
    name: "Streama Premium Yearly",
    recurringInterval: "year",
    tier: "premium_yearly",
  },
  subscription_student: {
    amount: 499,
    currency: "usd",
    description: "Streama Student monthly subscription",
    mode: "subscription",
    name: "Streama Student Monthly",
    recurringInterval: "month",
    tier: "student",
  },
  subscription_family: {
    amount: 1499,
    currency: "usd",
    description: "Streama Family monthly subscription",
    mode: "subscription",
    name: "Streama Family Monthly",
    recurringInterval: "month",
    tier: "family",
  },
  points_package: {
    amount: 999,
    currency: "usd",
    description: "1,000 Streama reward points",
    mode: "payment",
    name: "1,000 Streama Points",
    points: 1000,
  },
};

export interface CreateCheckoutSessionParams {
  customerEmail?: string | null;
  productType: StripeProductType;
  successUrl: string;
  cancelUrl: string;
  userId: number;
}

export interface CreatePaymentIntentParams {
  customerEmail?: string | null;
  productType: "points_package";
  userId: number;
}

let client: Stripe | undefined;

function getSecretKey(): string {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("Stripe is unavailable: STRIPE_SECRET_KEY is not configured.");
  }
  return secretKey;
}

/** Return one cached server-only Stripe SDK client. */
export function getStripeClient(): Stripe {
  if (!client) {
    client = new Stripe(getSecretKey());
  }
  return client;
}

/** Reset the client only in isolated tests after changing process.env. */
export function resetStripeClientForTests(): void {
  client = undefined;
}

/**
 * Validates the configured Stripe secret with a read-only account-balance
 * request. The response is discarded: no payment, customer, refund, or other
 * provider record is created or returned to Streama clients.
 */
export async function testStripeConnection(): Promise<boolean> {
  try {
    await getStripeClient().balance.retrieve();
    return true;
  } catch {
    return false;
  }
}

function buildMetadata(productType: StripeProductType, userId: number): Stripe.MetadataParam {
  const product = STRIPE_PRODUCT_CATALOG[productType];
  return {
    productType,
    userId: String(userId),
    ...(product.points ? { points: String(product.points) } : {}),
    ...(product.tier ? { tier: product.tier } : {}),
  };
}

/** Create a hosted Stripe Checkout session using a server-owned catalog entry. */
export async function createStripeCheckoutSession(params: CreateCheckoutSessionParams) {
  const stripe = getStripeClient();
  const product = STRIPE_PRODUCT_CATALOG[params.productType];
  const metadata = buildMetadata(params.productType, params.userId);

  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem = {
    price_data: {
      currency: product.currency,
      product_data: {
        description: product.description,
        name: product.name,
      },
      recurring: product.recurringInterval ? { interval: product.recurringInterval } : undefined,
      unit_amount: product.amount,
    },
    quantity: 1,
  };

  const session = await stripe.checkout.sessions.create({
    allow_promotion_codes: true,
    cancel_url: params.cancelUrl,
    client_reference_id: String(params.userId),
    customer_email: params.customerEmail ?? undefined,
    line_items: [lineItem],
    metadata,
    mode: product.mode,
    payment_intent_data: product.mode === "payment" ? { metadata } : undefined,
    subscription_data: product.mode === "subscription" ? { metadata } : undefined,
    success_url: params.successUrl,
  });

  if (!session.url) {
    throw new Error("Stripe did not return a hosted checkout URL.");
  }

  return session;
}

/** Create a Stripe PaymentIntent for in-app points purchase flows. */
export async function createStripePaymentIntent(params: CreatePaymentIntentParams) {
  const stripe = getStripeClient();
  const product = STRIPE_PRODUCT_CATALOG[params.productType];
  const metadata = buildMetadata(params.productType, params.userId);

  return stripe.paymentIntents.create({
    amount: product.amount,
    automatic_payment_methods: { enabled: true },
    currency: product.currency,
    description: product.description,
    metadata,
    receipt_email: params.customerEmail ?? undefined,
  });
}

export async function retrieveStripeCheckoutSession(sessionId: string) {
  return getStripeClient().checkout.sessions.retrieve(sessionId, {
    expand: ["payment_intent", "subscription"],
  });
}

export async function retrieveStripePaymentIntent(paymentIntentId: string) {
  return getStripeClient().paymentIntents.retrieve(paymentIntentId);
}

export async function cancelStripeSubscription(subscriptionId: string) {
  return getStripeClient().subscriptions.update(subscriptionId, {
    cancel_at_period_end: true,
  });
}

/** Verify Stripe's signed webhook payload before processing its event. */
export function verifyWebhookSignature(payload: Buffer | string, signature: string): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("Stripe webhook verification is unavailable: STRIPE_WEBHOOK_SECRET is not configured.");
  }
  return getStripeClient().webhooks.constructEvent(payload, signature, webhookSecret);
}

export function isSuccessfulCheckoutSession(session: Stripe.Checkout.Session): boolean {
  return session.payment_status === "paid" || session.payment_status === "no_payment_required";
}

export function isSuccessfulPaymentIntent(intent: Stripe.PaymentIntent): boolean {
  return intent.status === "succeeded";
}

import { calculateCreationSplit, type CreationOrigin, type PayoutDestinationType } from "../shared/creatorPricing";

export interface CreateCreatorSaleCheckoutParams {
  creationId: string;
  title: string;
  origin: CreationOrigin;
  grossPriceCents: number;
  buyerUserId: string | number;
  buyerEmail?: string | null;
  creatorId: string;
  payoutDestination: PayoutDestinationType;
  payoutTarget?: string;
  successUrl: string;
  cancelUrl: string;
}

/**
 * Create a hosted Stripe Checkout session for an approved Streama creator sale.
 * - Enforces $0.35 (35¢) minimum Streama fee floor on $2.00+ sales.
 * - Splits 88% Creator / 12% Streama for external/device creations, or 92% Creator / 8% Streama for Streama-native creations.
 * - Leaves all existing STRIPE_PRODUCT_CATALOG subscriptions, video calls, and marketplace pricing unchanged.
 */
export async function createCreatorSaleCheckoutSession(params: CreateCreatorSaleCheckoutParams) {
  const stripe = getStripeClient();
  const split = calculateCreationSplit(params.origin, params.grossPriceCents);

  if (split.grossPriceCents < 200) {
    throw new Error("Minimum sale price for Streama creator checkout is $2.00 USD.");
  }

  const metadata: Record<string, string> = {
    saleType: "streama_creator_creation",
    creationId: params.creationId,
    origin: params.origin,
    buyerUserId: String(params.buyerUserId),
    creatorId: params.creatorId,
    payoutDestination: params.payoutDestination,
    payoutTarget: params.payoutTarget || "",
    grossPriceCents: String(split.grossPriceCents),
    streamaCutCents: String(split.streamaCutCents),
    creatorPayoutCents: String(split.creatorPayoutCents),
    streamaFeePercent: String(split.streamaFeePercent),
    creatorSharePercent: String(split.creatorSharePercent),
  };

  const isStripeConnectAccount =
    params.payoutDestination === "bank_account" &&
    typeof params.payoutTarget === "string" &&
    params.payoutTarget.startsWith("acct_");

  const session = await stripe.checkout.sessions.create({
    allow_promotion_codes: false,
    cancel_url: params.cancelUrl,
    client_reference_id: String(params.buyerUserId),
    customer_email: params.buyerEmail ?? undefined,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: params.title,
            description: `Original Streama Creator Release (${split.creatorSharePercent}% Creator / ${split.streamaFeePercent}% Streama)`,
          },
          unit_amount: split.grossPriceCents,
        },
        quantity: 1,
      },
    ],
    metadata,
    mode: "payment",
    payment_intent_data: isStripeConnectAccount
      ? {
          application_fee_amount: split.streamaCutCents,
          transfer_data: {
            destination: params.payoutTarget!,
          },
          metadata,
        }
      : { metadata },
    success_url: params.successUrl,
  });

  if (!session.url) {
    throw new Error("Stripe did not return a hosted checkout URL.");
  }

  return { session, split };
}
