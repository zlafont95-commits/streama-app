# Streama WebSocket Transport Decisions

> **PROPRIETARY AND CONFIDENTIAL**  
> Copyright © 2026 Zachary Lafontaine. All rights reserved.

## Purpose

Streama’s realtime transport carries **authenticated, mutation-only invalidations**. Persisted tRPC queries remain the source of truth; socket messages do not carry catalog records, private financial data, message bodies, room details, or provider identifiers.

## Heartbeat and connection lifecycle

The WebSocket server accepts protocol-level `ping` messages and returns `pong`. It does not run a perpetual browser or server heartbeat interval. Connection cleanup is driven by native close and error lifecycle events, and the shared browser connection retries with a bounded exponential backoff after an unexpected close. This avoids timer-driven background activity while retaining a bounded recovery path.

## Message batching

Streama does not batch mutation invalidations. Each event is intentionally compact and has no entity payload. Batching would delay message, call, queue, payment, or consent-state refreshes while providing no material data-transfer benefit. The shared connection reference-counts subscriptions and the server disables per-message compression, avoiding repeated handshakes and unnecessary compression work without holding user-visible state in an unsent batch.

## Load and device validation

Network-load, multi-device synchronization, and offline behavior remain deployment and real-device validation prerequisites. They require authenticated concurrent users, a deployed gateway, and real mobile/browser network conditions; they cannot be truthfully simulated from repository code.
