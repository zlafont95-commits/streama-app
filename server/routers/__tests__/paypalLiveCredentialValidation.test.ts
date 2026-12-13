/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";

const runLiveCredentialValidation = process.env.PAYPAL_MODE === "live" && process.env.PAYPAL_CREDENTIAL_VALIDATION === "1";

describe("PayPal live credential validation", () => {
  it.skipIf(!runLiveCredentialValidation)("obtains a token without creating an order, subscription, or other payment action", async () => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    const clientSecret = process.env.PAYPAL_CLIENT_SECRET;

    expect(clientId).toBeTruthy();
    expect(clientSecret).toBeTruthy();

    const authorization = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const response = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authorization}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });

    expect(response.status).toBe(200);
    const payload = (await response.json()) as { access_token?: string };
    expect(payload.access_token).toBeTruthy();
  }, 30_000);
});
