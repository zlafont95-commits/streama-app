# Streama Payment Analytics Production Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It describes the financial-reporting boundary for Streama and may be used only by authorized project personnel.

## Verified Analytics Contract

Streama’s administrative payment analytics now read only persisted records from the `payments` and `users` tables. Revenue recognizes only payment records with `status = completed`; pending and failed metrics are reported separately. The dashboard does not create revenue forecasts, sample transactions, browser-derived amounts, estimated product names, or arbitrary payment-provider labels.

| Metric | Authoritative source | Calculation boundary |
|---|---|---|
| Completed revenue and average order value | Completed payment records | Minor-unit `amount` values aggregate before conversion to USD display values. |
| Payment success rate | Completed and failed payment records | Calculated only when completed transactions exist. |
| Product revenue | Provider metadata persisted with a completed payment | Missing or unreadable `productType` is reported as `unclassified`, never guessed. |
| Purchasing users and repeat purchase rate | Completed payment records grouped by `userId` | Each account is counted once; a repeat purchaser has more than one completed transaction in the reporting window. |
| Payment-method distribution | Completed payment records grouped by `paymentMethod` | The reported label is the persisted provider method, not an inferred classification. |
| Customer lifetime value | All completed payment records grouped by `userId` | Results are aggregated per account and sorted by recorded completed spend. |

> Provider checkout success alone is not revenue recognition. Streama reports a payment as completed only after the configured provider’s verified completion path persists the completed payment state.

## Remaining Production Gates

The analytics layer is database-backed and protected by server-side administrator authorization. It will remain empty or report zero values until verified provider flows persist completed payment records. PayPal still requires the four live billing plans and registered webhook, while Stripe requires the intended account connection and webhook validation. These provider prerequisites must be completed before a production payment volume can exist.
