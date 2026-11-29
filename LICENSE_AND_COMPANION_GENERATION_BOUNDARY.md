# License and Companion Generation Production Boundary

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Licensing

All public, owner, administrative, validation, activation, enforcement, device, reporting, and portal licensing flows are intentionally unavailable. The prior local key-generation and activation helper stack has been removed. The only remaining licensing router operation is a status response that accurately declares the provider-backed licensing prerequisite.

This prevents Streama from issuing an entitlement, inferring a license state, accepting a browser-provided key, or creating a device activation before an approved licensing provider can establish verified payment linkage, ownership, and durable device policy.

## Companion Multiplayer

Companion presence, invitation, acceptance, and persisted state remain authenticated and consent-scoped. Battle resolution and breeding completion are intentionally unavailable because they require atomic transactions that lock the session, compute the outcome once, write lineage and offspring safely, and emit resulting events only after commit.

| Area | Current boundary | Re-enable only when |
| --- | --- | --- |
| License issuance and validation | Provider-unavailable | Provider-backed payment, entitlement, ownership, and device policy exist. |
| Companion battle resolution | Atomic-outcome unavailable | A transaction-safe one-time resolution transition exists. |
| Companion breeding completion | Atomic-lineage unavailable | Session locking and atomic lineage/offspring writes exist. |
