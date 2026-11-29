# Streama Points Writer Production Boundary

> **Copyright © 2026 Zachary Lafontaine. All rights reserved.** This proprietary document records the production boundary for Streama account-point mutations.

## Approved mutation paths

Account points may change only through the following **transactional** paths. Each route uses a persisted balance update and ledger insert in the same database transaction.

| Path | Preconditions | Balance protection | Idempotency boundary |
|---|---|---|---|
| `paypal.capturePayment` | PayPal order is verified server-side | Atomic balance increment and ledger insert | Payment must transition from `pending` to `completed` once |
| `stripe.confirmPayment` | Stripe Checkout Session or Payment Intent is verified server-side | Atomic balance increment and ledger insert | Payment must transition from `pending` to `completed` once |
| Signed provider webhooks | Provider signature is verified before fulfillment | Reuses transactional fulfillment service | Payment must transition from `pending` to `completed` once |
| Referral claim | Server-owned referral code and claimant checks pass | Atomic dual-account increments and dual ledger entries | Unique claimant index on `referrals.referred_user_id` |
| Video invite using points | Server-owned pricing exists and invite recipient exists | Conditional atomic debit rejects an insufficient balance | Invitation creation and debit occur together |

## Retired mutation paths

The generic database helpers, engagement earn/redeem/gift functions, browser-reported liked-song progression, media and achievement awards, task-completion writer, point transfers, public leaderboard actions, and local seeding scripts have been removed or gated. They must not be restored without a verified event source, authorization policy, atomic balance operation, immutable transaction record, and regression coverage.

## New-account default

New `users` records now default to **zero** points. The applied `0038_remove_default_points_grant.sql` migration changes only the schema default; it intentionally does not rewrite existing balances, because reconciliation of live account history requires owner approval.

## Migration metadata note

The existing Drizzle snapshot archive contains disconnected historical parent references. Isolated generation confirms that a superficial chain repair produces a large migration which repeats already-applied schema work, so it must **not** be copied into the production repository. The current database default correction was applied non-destructively and is represented by the reviewed `0038` SQL migration. Reconstructing the legacy Drizzle snapshot archive requires a separate, owner-approved migration-history reconciliation before future automatic generation is enabled.
