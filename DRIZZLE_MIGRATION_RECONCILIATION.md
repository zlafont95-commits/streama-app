# Drizzle Migration Reconciliation

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Purpose

Streama’s connected database contained a valid, live schema while the retained Drizzle snapshot history contained disconnected parent pointers. The collision made `drizzle-kit generate` fail before deployment could evaluate pending schema changes. The active lineage now ends in a verified baseline snapshot and the database migration ledger records the matching no-op reconciliation files.

## Safety Controls

| Control | Outcome |
| --- | --- |
| Snapshot lineage | The active `drizzle/meta` directory contains one connected 0000 → 0001 → 0002 lineage. |
| Legacy history | Disconnected historical snapshots are preserved outside the active metadata directory in `drizzle/legacy-meta`. |
| Live data protection | The three reconciliation SQL files contain no schema-changing statements, so replay registers metadata only. |
| Database verification | All tables targeted by the previously generated duplicate DDL were confirmed to already exist before reconciliation. |
| Regression coverage | `server/__tests__/drizzleMigrationMetadata.test.ts` asserts the active chain, journal entries, and no-op SQL contract. |

## Applied Migration 0038: Zero Default Points

`drizzle/migrations/0038_remove_default_points_grant.sql` was applied to the connected database before the metadata repair. The active `0002_schema_baseline_reconciliation` snapshot explicitly captures that durable state: `users.points` is a non-null integer with a default of `0`. The connected database column was verified with the same type, nullability, and default. Therefore, the no-op reconciliation migration safely **supersedes the old unregistered source-file history** without replaying migration 0038 or modifying existing account balances.

The regression suite verifies both the retained 0038 SQL intent and its representation in the active snapshot. This prevents a future migration generation from accidentally reintroducing a nonzero default grant or from treating the already-applied change as pending DDL.

## Operational Rule

Run `pnpm db:push` for future schema work. It now completes the generation check without a snapshot-chain collision. Review every newly generated SQL migration before applying it; do not alter the reconciliation entries or move archived snapshots back into `drizzle/meta`.
