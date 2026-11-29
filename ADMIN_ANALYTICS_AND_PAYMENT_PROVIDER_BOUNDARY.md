# Streama Administrator Analytics and Payment Provider Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It describes the server-side administrative reporting and subscription-payment boundary for Streama.

## Administrator Analytics Contract

Administrative analytics use persisted Streama records only. Completed revenue and payment status counts derive from the `payments` table. Subscriber and account values derive from the `users` table. Time-windowed payment trends query payment records within the requested, bounded reporting window and group them by their persisted status.

| Removed behavior | Current behavior |
|---|---|
| Fixed `healthy` platform status and `99.9%` uptime claim | Uptime and service-health monitoring are reported as unavailable until a real monitoring provider is configured. |
| Lifetime totals described as a selected-day trend | Payment trend metrics are calculated from records inside the selected day window. |
| Any account marked `active` counted as a subscription | Only non-free, paid-tier accounts marked active are counted. |
| First 100 ranked accounts reported as all active users | Engagement response identifies its ranked-account sample size. |
| Unlabeled currency-unit metrics | Revenue fields explicitly use `Minor` suffixes when returned in minor currency units. |

> Successful database aggregation does not prove service uptime. Streama exposes database-backed metrics separately from unavailable operational telemetry.

## Subscription Payment Boundary

The legacy payment-subscription feature route is now read-only. It can return subscription-plan information, a user’s persisted subscription state, and that user’s completed payment history. It cannot directly create a completed payment, grant a paid entitlement, initiate a synthetic subscription, or cancel a provider-managed subscription.

Verified Stripe and PayPal provider paths remain the only routes permitted to initiate checkout and persist a verified completion or entitlement. Live activation still depends on the active provider requirements already documented for Streama: PayPal billing plans and signed webhook registration, plus Stripe account and webhook validation.
