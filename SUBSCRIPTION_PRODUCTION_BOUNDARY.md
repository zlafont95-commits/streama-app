# Streama Subscription Production Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It describes the production subscription boundary for Streama and may be used only by authorized project personnel.

## Current Production Behavior

The simulated subscription-change API, browser client service, preview component, and history component have been removed. Streama no longer fabricates plans, proration amounts, refunds, completed upgrades, completed downgrades, or subscription-change history.

The canonical server-owned subscription amounts are USD 4.99 monthly for Student, USD 9.19 monthly for Premium Monthly, USD 89.19 yearly for Premium Yearly, and USD 14.99 monthly for Family. Provider checkout and billing state remain the source of truth.

## Activation Requirements

| Requirement | Current state | Activation condition |
|---|---|---|
| Stripe subscriptions | Existing project integration | Connect the intended Stripe account and validate its webhook configuration. |
| PayPal subscriptions | Live OAuth validated; account has zero plans | Create the four live billing plans and configure their new IDs. |
| PayPal callbacks | Server handler exists | Deploy Streama, register `/api/paypal/webhook`, and configure `PAYPAL_WEBHOOK_ID`. |
| Upgrade / downgrade changes | Intentionally unavailable | Implement provider-native subscription modification only after the active provider can supply verified subscription state and proration rules. |

## Safety Rule

> A subscription transition is never reported as completed until the configured provider returns verified state and Streama’s signed webhook or verified provider lookup confirms it. No client-side calculation or synthetic transaction may fulfill a paid entitlement.
