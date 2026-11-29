# Streama PayPal Live Account Setup

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It is provided solely for configuring the Streama production payment integration. Do not share its configuration details outside the authorized project team.

## Verified Current State

The currently configured PayPal live Client ID and Secret can obtain a live OAuth token without creating an order, subscription, capture, refund, or webhook event. The active PayPal account returns **zero live billing plans**. Therefore, the older configured plan identifiers do not belong to this account and must not be used for production subscriptions.

## Required Live Billing Plans

Create the following plans in the **Live** PayPal developer dashboard under the same app that owns the validated Client ID. The currency, amount, and billing interval must match exactly because Streama keeps subscription amount validation server-side.

| Streama tier | Suggested PayPal product / plan name | Amount | Interval | Environment variable to update |
|---|---|---:|---|---|
| Student | Streama Student — Monthly | USD 4.99 | Monthly | `PAYPAL_PLAN_STUDENT` |
| Premium Monthly | Streama Premium — Monthly | USD 9.19 | Monthly | `PAYPAL_PLAN_MONTHLY` |
| Premium Yearly | Streama Premium — Yearly | USD 89.19 | Yearly | `PAYPAL_PLAN_YEARLY` |
| Family | Streama Family — Monthly | USD 14.99 | Monthly | `PAYPAL_PLAN_FAMILY` |

After creating each plan, copy only its **Plan ID** into the matching project secret. Do not put product IDs, bank details, API credentials, or webhook verification material in source code or chat.

## Required Live Webhook

After deployment is available, create one live webhook in the same PayPal app:

| Field | Required value |
|---|---|
| Webhook URL | `https://<deployed-streama-domain>/api/paypal/webhook` |
| Project secret | Save the PayPal-provided webhook ID as `PAYPAL_WEBHOOK_ID` |
| Events to subscribe | `PAYMENT.CAPTURE.COMPLETED`, `BILLING.SUBSCRIPTION.ACTIVATED`, `BILLING.SUBSCRIPTION.CANCELLED` |

Streama verifies PayPal webhook signatures server-side. The webhook is intentionally not production-ready until a deployed HTTPS URL and the matching `PAYPAL_WEBHOOK_ID` are configured. Test delivery should use PayPal’s dashboard tooling only after the project is deployed; do not create a real customer purchase merely to test configuration.

## Completion Check

Once the four plan IDs and webhook ID are saved, notify the project team with **“PayPal plans and webhook saved.”** Streama can then run read-only plan matching and webhook-readiness checks before any live subscription or payment activation is considered.
