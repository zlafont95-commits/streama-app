# Streama Client Components Production Boundary

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Purpose

This record captures the completed audit of Streama’s mounted client components, hooks, contexts, and unused client artifacts. The audit removes browser-generated data and mock interaction paths from the production surface while retaining interfaces backed by authenticated server data or authorized direct media URLs.

## Verified Boundary

| Area | Production behavior |
|---|---|
| Push, OAuth, licensing, and voice search | Explicitly unavailable until their server-side providers and credentials are configured. No browser token or license-key persistence remains. |
| Notifications | The global client notification context is ephemeral only. Persisted account notifications are shown through the authenticated server-backed Notifications page. |
| Search and discovery | The mounted realtime search UI presents a provider-unavailable state until a licensed provider exists. Public advanced search remains limited to persisted public content. |
| Media playback | Direct audio or video URLs can be played when authorized by an active server-backed feature. Unfinished browser-only queue skipping is not exposed. |
| Companion | Companion selection, state, interactions, guidance, and progression use authenticated tRPC procedures. Random movement is cosmetic only and does not award progress or alter account data. |
| Retired artifacts | Unused mock or demo services and components, including simulated playback, social, platform, search, licensing, and showcase modules, were removed. |

## Guardrails

Regression tests protect the unavailable provider states, non-persisted notification context, removed mock components, typed ContentGrid behavior, typed 404 route, and direct-media/no-queue boundary. Any future provider integration must be implemented server-side, with authenticated, provider-verified data contracts and new regression coverage.

## Remaining Prerequisites

The client must remain unavailable rather than fabricate outcomes until the corresponding owner or provider prerequisites are complete: licensed content/catalog access, server-side OAuth provider credentials, server-side licensing persistence, secure push delivery, and provider-confirmed payment or subscription activation.
