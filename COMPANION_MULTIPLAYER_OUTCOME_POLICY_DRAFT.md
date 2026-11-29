# Streama Companion Multiplayer Outcome Policy — Draft for Approval

> **Status: proposal only.** This document does not activate battle resolution, breeding completion, rewards, progression changes, transfers, marketplace value, NFTs, payouts, or other durable outcomes. The current service must remain fail-closed until the owner approves the policy, legal/privacy review is complete where applicable, the transactional implementation is tested, and the manual multi-account gates pass.

**Copyright © 2026 Zachary Lafontaine. All rights reserved.** Streama is proprietary and confidential software.

## Purpose and boundaries

Streama currently supports consent-controlled nearby presence, invitations, and participant acceptance records. It does not currently claim that a battle has been resolved or that a breeding session has produced an offspring. This draft defines the minimum rules that would be required before those mutations could be considered for implementation.

The feature must remain account-scoped and consent-first. It must use the existing opaque coarse proximity-cell and invitation model, must not accept raw device coordinates, and must not infer a user’s private location, relationships, preferences, or activity. It must not create a financial, transferable, blockchain, NFT, payout, or real-world-value outcome.

## Proposed battle policy

A battle could be resolved only when the following conditions are true in one database transaction: the battle exists; the authenticated caller is one of the two participants; the battle is in `ready` status; the accepted invitation and both companion records are valid; the battle has not expired; and the transition from `ready` to `resolved` succeeds exactly once.

The outcome would be a deterministic gameplay result derived from the server-owned battle seed and a snapshot of the two persisted companion inputs. The server would write only the winner participant and a concise, non-monetary summary. It would not award currency, points, items, ownership, rarity, marketplace status, or a promise of future value. A second request would return the already-persisted result without recalculating it.

| Requirement | Draft rule | Must be verified before activation |
|---|---|---|
| Authorization | Only one of the two battle participants may request resolution. | Tests for initiator, opponent, unrelated user, and unauthenticated access. |
| Readiness | Only an accepted invitation whose battle is `ready` may resolve. | Tests for pending, declined, cancelled, expired, and already-resolved states. |
| Determinism | Use the persisted server seed and a persisted companion snapshot; never client-provided randomness. | Repeat-request and concurrent-request tests. |
| Idempotency | One successful transition; subsequent requests return the same stored result. | Database transaction and unique-state-transition tests. |
| Outcome scope | Winner and summary only; no value-bearing rewards or transfers. | Schema/service inspection and response-contract tests. |
| Privacy | Do not expose proximity cells, raw coordinates, or unrelated participant data. | Response and log redaction tests. |

## Proposed breeding policy

A breeding session could be completed only when the session exists; the authenticated caller is an authorized participant; all invited participants have accepted; the session is not expired or cancelled; each parent companion is still owned by the recorded participant; and the session can transition from `ready` to `completed` exactly once in one database transaction.

The transaction would create or reuse a lineage record using a server-derived parent signature, then create the offspring record with the approved parent-derived skill and trait representation. It would not mint an NFT, transfer ownership between users, list an asset, make a rarity or financial-value claim, or create an external marketplace/provenance record. The ownership destination and naming rules must be explicitly approved before implementation because the current three-parent flow does not, by itself, establish who owns the resulting offspring.

| Requirement | Draft rule | Must be verified before activation |
|---|---|---|
| Participant consent | Every accepted participant must be present in the session and linked to one parent companion. | Multi-account acceptance, withdrawal, and expiry tests. |
| Ownership | Every parent must still belong to the recorded participant at completion. | Ownership-change and authorization tests. |
| Parent count | A session has two or three accepted parents, matching the stored participant records. | Boundary tests for one, four, duplicate, and withdrawn parents. |
| Lineage idempotency | A deterministic parent signature must prevent duplicate lineage records. | Concurrent completion and retry tests. |
| Offspring ownership | Owner, display name, active state, and any parent-consent rule must be approved before implementation. | Owner/legal approval record and schema/service tests. |
| Outcome scope | Skills and traits are in-app progression data only; no external value or transfer claim. | API, UI, policy, and marketplace-boundary tests. |

## Required approval record

Before any implementation is enabled, the owner must approve the proposed outcome rules in writing, including the battle result formula, the breeding ownership destination, the permitted skill/trait inheritance rules, the user-facing disclosures, and the handling of retries, expiry, withdrawal, account deletion, and moderation. Legal review should confirm that the feature does not create an unintended gambling, prize, financial-product, transferable-asset, or consumer-value representation.

The approval must be accompanied by a migration and rollback plan, transaction-level tests against the production-compatible database engine, authenticated two- and three-account tests, privacy review, and an explicit decision about whether any existing companion progression is changed. Until these conditions are recorded, the current unavailable errors are the correct production behavior.

## Activation checklist

| Gate | State |
|---|---|
| Owner-approved gameplay policy | **Pending** |
| Legal/privacy review of outcome disclosures | **Pending** |
| Transaction design and production-compatible migration review | **Pending** |
| Concurrent retry and idempotency tests | **Pending** |
| Multi-account acceptance, withdrawal, and expiry tests | **Pending** |
| Manual device and deployed-environment validation | **Pending** |
| Marketplace, payout, NFT, blockchain, and transfer activation | **Not part of this proposal** |

Until all applicable gates are complete, `resolveBattle` and `completeBreedingSession` must continue to fail closed with explicit unavailable messages.
