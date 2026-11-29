# Streama PayPal Live Readiness

Copyright (c) 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It may not be copied, modified, distributed, sublicensed, or used without prior written permission from Zachary Lafontaine and an applicable signed license agreement.

## Validation Result

The owner confirmed that the supplied PayPal REST credentials are **live** credentials. Streama’s `PAYPAL_MODE` is configured as `live`, and a token-only request to the PayPal live OAuth endpoint succeeded. The validation created **no** order, subscription, charge, refund, webhook event, or customer-facing billing action.

## Current Live-Account Readiness

| Requirement | Status | Evidence / implication |
| --- | --- | --- |
| Live REST credentials | Validated | The live OAuth token endpoint returned an access token through the opt-in credential validation test. |
| Subscription billing plans | Not configured | A read-only live billing-plan inventory returned `total_items: 0`; Streama cannot safely offer PayPal subscriptions until four matching plans exist. |
| PayPal webhook identifier | Not configured | `PAYPAL_WEBHOOK_ID` is absent, so server-side PayPal webhook signature verification remains unavailable. |
| One-time PayPal points purchase | Code-ready | The server uses a fixed, server-owned product amount and provider verification, but live checkout is not activated by this validation. |

## Required Owner Actions Before PayPal Subscription Activation

Create the following live PayPal Billing Plans in the same live account. Their cadence and amount must match the Streama server-owned catalog before the corresponding environment value is entered.

| Streama tier | Server-owned price | Required environment variable |
| --- | ---: | --- |
| Student | USD 4.99 monthly | `PAYPAL_PLAN_STUDENT` |
| Premium Monthly | USD 9.19 monthly | `PAYPAL_PLAN_MONTHLY` |
| Premium Yearly | USD 89.19 yearly | `PAYPAL_PLAN_YEARLY` |
| Family | USD 14.99 monthly | `PAYPAL_PLAN_FAMILY` |

Register the deployed production callback endpoint, `https://<your-production-domain>/api/paypal/webhook`, in the PayPal live developer dashboard. Provide the resulting webhook ID as `PAYPAL_WEBHOOK_ID`. Streama must then validate the plan identifiers and the webhook signature path before live subscription checkout is enabled.
