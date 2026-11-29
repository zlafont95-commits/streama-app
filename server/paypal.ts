/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This module keeps PayPal credentials server-side and verifies provider status before
 * local fulfillment. It supports REST Orders and Billing Subscriptions APIs.
 */

export interface PayPalConfig {
  clientId: string;
  clientSecret: <REDACTED_FOR_USB_HANDOFF>
  mode: "sandbox" | "live";
}

export interface CreateOrderParams {
  amount: number;
  cancelUrl: string;
  currency: string;
  description: string;
  returnUrl: string;
  tier: string;
  userId: number;
}

export interface CreateSubscriptionParams {
  cancelUrl: string;
  planId: string;
  returnUrl: string;
  tier: string;
  userId: number;
}

type PayPalOrder = {
  id: string;
  links?: Array<{ href: string; rel: string }>;
  purchase_units?: Array<{
    amount?: { currency_code?: string; value?: string };
    custom_id?: string;
    payments?: { captures?: Array<{ id?: string; amount?: { currency_code?: string; value?: string } }> };
  }>;
  status: string;
};

type PayPalSubscription = {
  id: string;
  links?: Array<{ href: string; rel: string }>;
  status: string;
  subscriber?: { email_address?: string; payer_id?: string };
  custom_id?: string;
};

let paypalConfig: PayPalConfig | undefined;

export function initializePayPal(config: PayPalConfig): PayPalConfig {
  if (!config.clientId || !config.clientSecret) {
    throw new Error("PayPal is unavailable: PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET must be configured.");
  }
  paypalConfig = config;
  return config;
}

export function initializePayPalFromEnvironment(): PayPalConfig {
  if (paypalConfig) return paypalConfig;
  const mode = process.env.PAYPAL_MODE === "live" ? "live" : "sandbox";
  return initializePayPal({
    clientId: process.env.PAYPAL_CLIENT_ID ?? "",
    clientSecret: <REDACTED_FOR_USB_HANDOFF>
    mode,
  });
}

function getConfig(): PayPalConfig {
  return paypalConfig ?? initializePayPalFromEnvironment();
}

function getPayPalBaseUrl(): string {
  return getConfig().mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

async function getPayPalAccessToken(): Promise<string> {
  const config = getConfig();
  const authorization = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64");
  const response = await fetch(`${getPayPalBaseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authorization}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!response.ok) {
    throw new Error("PayPal authentication failed. Check client credentials and account mode.");
  }
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) throw new Error("PayPal did not return an access token.");
  return payload.access_token;
}

/**
 * Validates server-side PayPal OAuth credentials without creating a payment,
 * subscription, order, refund, or returning an access token to a caller.
 */
export async function testPayPalConnection(): Promise<boolean> {
  try {
    await getPayPalAccessToken();
    return true;
  } catch {
    return false;
  }
}

async function callPayPal<T>(path: string, init: RequestInit): Promise<T> {
  const accessToken= <REDACTED_FOR_USB_HANDOFF>
  const response = await fetch(`${getPayPalBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error(`[PayPal] ${init.method ?? "GET"} ${path} failed:`, detail);
    throw new Error("PayPal request was declined.");
  }
  if (response.status === 204) {
    return {} as T;
  }
  return (await response.json()) as T;
}

function approvalUrl(links: Array<{ href: string; rel: string }> | undefined): string | undefined {
  return links?.find(link => link.rel === "approve" || link.rel === "payer-action")?.href;
}

export async function createPayPalOrder(params: CreateOrderParams) {
  const amount = (params.amount / 100).toFixed(2);
  const body = await callPayPal<PayPalOrder>("/v2/checkout/orders", {
    method: "POST",
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: { currency_code: params.currency, value: amount },
          custom_id: JSON.stringify({ tier: params.tier, userId: params.userId }),
          description: params.description,
        },
      ],
      application_context: {
        brand_name: "Streama",
        cancel_url: params.cancelUrl,
        return_url: params.returnUrl,
        user_action: "PAY_NOW",
      },
    }),
  });
  return { approvalUrl: approvalUrl(body.links), orderId: body.id, status: body.status };
}

export async function capturePayPalOrder(orderId: string) {
  const body = await callPayPal<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
    method: "POST",
    body: "{}",
  });
  const unit = body.purchase_units?.[0];
  const capture = unit?.payments?.captures?.[0];
  return {
    amount: capture?.amount,
    captureId: capture?.id,
    customId: unit?.custom_id,
    orderId: body.id,
    status: body.status,
  };
}

export async function getPayPalOrderDetails(orderId: string) {
  return callPayPal<PayPalOrder>(`/v2/checkout/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
}

export async function createPayPalSubscription(params: CreateSubscriptionParams) {
  const body = await callPayPal<PayPalSubscription>("/v1/billing/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      application_context: {
        brand_name: "Streama",
        cancel_url: params.cancelUrl,
        return_url: params.returnUrl,
        user_action: "SUBSCRIBE_NOW",
      },
      custom_id: JSON.stringify({ tier: params.tier, userId: params.userId }),
      plan_id: params.planId,
    }),
  });
  return { approvalUrl: approvalUrl(body.links), status: body.status, subscriptionId: body.id };
}

export async function getPayPalSubscriptionDetails(subscriptionId: string) {
  return callPayPal<PayPalSubscription>(`/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, { method: "GET" });
}

export async function cancelPayPalSubscription(subscriptionId: string, reason = "Cancelled by customer") {
  await callPayPal(`/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}/cancel`, {
    method: "POST",
    body: JSON.stringify({ reason }),
  });
  return { cancelAtPeriodEnd: false, success: true };
}

export async function refundPayPalPayment(captureId: string, amount?: number) {
  const body = amount
    ? JSON.stringify({ amount: { currency_code: "USD", value: (amount / 100).toFixed(2) } })
    : "{}";
  return callPayPal<{ amount?: { value?: string }; id: string; status: string }>(
    `/v2/payments/captures/${encodeURIComponent(captureId)}/refund`,
    { method: "POST", body },
  );
}

/** Verify PayPal webhook signatures through PayPal's verification endpoint. */
export async function verifyPayPalWebhook(payload: unknown, headers: Record<string, string | undefined>): Promise<boolean> {
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) {
    throw new Error("PayPal webhook verification is unavailable: PAYPAL_WEBHOOK_ID is not configured.");
  }
  const body = await callPayPal<{ verification_status?: string }>("/v1/notifications/verify-webhook-signature", {
    method: "POST",
    body: JSON.stringify({
      auth_algo: headers["paypal-auth-algo"],
      cert_url: headers["paypal-cert-url"],
      transmission_id: headers["paypal-transmission-id"],
      transmission_sig: headers["paypal-transmission-sig"],
      transmission_time: headers["paypal-transmission-time"],
      webhook_event: payload,
      webhook_id: webhookId,
    }),
  });
  return body.verification_status === "SUCCESS";
}
