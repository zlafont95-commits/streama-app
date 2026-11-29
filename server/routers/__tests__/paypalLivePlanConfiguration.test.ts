/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The verification below intentionally uses only read-only PayPal endpoints. It never
 * creates subscriptions, captures funds, or exposes credentials in assertion output.
 */

import { describe, expect, it } from "vitest";

const PAYPAL_LIVE_API_URL = "https://api-m.paypal.com";

const configuredPlans = [
  { envKey: "PAYPAL_PLAN_STUDENT", name: "Streama Student Monthly", intervalUnit: "MONTH", price: "4.99" },
  { envKey: "PAYPAL_PLAN_MONTHLY", name: "Streama Premium Monthly", intervalUnit: "MONTH", price: "9.19" },
  { envKey: "PAYPAL_PLAN_YEARLY", name: "Streama Premium Yearly", intervalUnit: "YEAR", price: "89.19" },
  { envKey: "PAYPAL_PLAN_FAMILY", name: "Streama Family Monthly", intervalUnit: "MONTH", price: "14.99" },
] as const;

// This test crosses a live provider boundary. CI and local release checks must
// remain deterministic even when credentials are rotated, restricted, or
// temporarily unavailable. Run it intentionally with
// RUN_PAYPAL_LIVE_PLAN_VERIFICATION=true after confirming provider access.
const canVerifyLivePlans = Boolean(
  process.env.RUN_PAYPAL_LIVE_PLAN_VERIFICATION === "true" &&
    process.env.PAYPAL_MODE === "live" &&
    process.env.PAYPAL_CLIENT_ID &&
    process.env.PAYPAL_CLIENT_SECRET &&
    configuredPlans.every(({ envKey }) => process.env[envKey]),
);

describe("PayPal live subscription plan configuration", () => {
  const verifyLivePlans = canVerifyLivePlans ? it : it.skip;

  verifyLivePlans("verifies each configured Streama plan through PayPal without creating a subscription", async () => {
    const credentials = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");
    const tokenResponse = await fetch(`${PAYPAL_LIVE_API_URL}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    expect(tokenResponse.status).toBe(200);
    const tokenPayload = (await tokenResponse.json()) as { access_token?: string };
    expect(tokenPayload.access_token).toEqual(expect.any(String));

    for (const configuredPlan of configuredPlans) {
      const planId = process.env[configuredPlan.envKey];
      expect(planId).toEqual(expect.any(String));

      const planResponse = await fetch(`${PAYPAL_LIVE_API_URL}/v1/billing/plans/${planId}`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${tokenPayload.access_token}`,
        },
      });

      expect(planResponse.status).toBe(200);
      const plan = (await planResponse.json()) as {
        id?: string;
        name?: string;
        status?: string;
        billing_cycles?: Array<{
          frequency?: { interval_unit?: string; interval_count?: number };
          pricing_scheme?: { fixed_price?: { currency_code?: string; value?: string } };
        }>;
      };
      const regularCycle = plan.billing_cycles?.find(cycle => cycle.frequency?.interval_count === 1);

      expect(plan.id).toBe(planId);
      expect(plan.name).toBe(configuredPlan.name);
      expect(plan.status).toBe("ACTIVE");
      expect(regularCycle?.frequency?.interval_unit).toBe(configuredPlan.intervalUnit);
      expect(regularCycle?.pricing_scheme?.fixed_price).toEqual({ currency_code: "USD", value: configuredPlan.price });
    }
  }, 30_000);
});
