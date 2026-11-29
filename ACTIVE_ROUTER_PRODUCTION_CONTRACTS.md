# Streama Active Router Production Contracts

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

Every router registered in `server/routers.ts` is required to expose one of three production contracts: persisted database data, a verified provider boundary, or an explicit unavailable response. This inventory is enforced by `activeRouterProductionContractInventory.test.ts`, which parses every registered router module and rejects any module without a qualifying contract marker.

| Contract type | Active feature families | Deployment interpretation |
|---|---|---|
| **Persisted database** | Profiles, avatars and covers, settings, playlists, creator media, podcasts, messages, group chat, friendships, notifications, points, referrals, invitations, watch parties, pet companion records, Streama Assistant opt-in settings and bounded feedback, and analytics scoped to stored records | Repository-ready when database migration and account authorization are present |
| **Verified provider** | Stripe, PayPal, LiveKit, Pinata/IPFS, provider-owned subscription flows, and owner-only external-service configuration metadata | Provider settings can be reported only as non-sensitive configuration presence; every live capability still requires provider account configuration and end-to-end validation, with no local simulated fallback |
| **Explicitly unavailable** | Licensed streaming/search/discovery catalog, licensing/entitlements, browser push delivery, legacy social messaging, platform sync, public presence, and non-atomic companion outcomes | Deliberately non-functional until the documented provider, consent, or transactional prerequisite is complete |

The contract inventory is a structural safety gate. It does not claim that an external provider is live; provider readiness remains governed by the launch blockers and real-device validation checklist.

## Owner external-service administration

`externalServiceAdmin` is an owner-only provider-boundary router. It returns non-sensitive setting names, configuration-presence status, activation gates, and verification steps for LiveKit, Pinata/IPFS, PayPal, Stripe, catalogue, and monitoring services. Its user-triggered connection check makes only approved read-only authorization calls for configured LiveKit, Pinata, PayPal, and Stripe services; it never creates or changes provider records and returns only a normalized verification state. Catalogue and monitoring checks remain explicitly unavailable until a side-effect-free provider-specific method is approved. The router never accepts browser-supplied credentials or returns API keys, tokens, URLs, client secrets, webhook values, or provider account identifiers. Credential changes remain restricted to the managed secure-secrets surface.

## Streama Assistant

`streamaAssistant` is an authenticated persisted router. It stores only explicit per-account enablement, response-style settings, and bounded helpful/not-helpful feedback. Raw assistant messages and model responses are not retained as memory. Model calls remain server-owned, destinations are allowlisted internal routes, and navigation requires a member confirmation. The separate assistant cannot mutate the pet companion system, payments, content, social state, or account settings.

## Pet MemeCards and legal acceptance

`petMemeCard` is an authenticated persisted router for account-owned card, caption, trade, print, grading, QR, holograph, and provenance records. Sales, payouts, physical fulfillment, grading provider actions, and external provenance verification fail closed until their provider and compliance prerequisites are verified. `legal` publishes versioned terms and privacy documents and stores a per-account acceptance record. Pet MemeCard operations require the current legal versions server-side, so the acknowledgement cannot be bypassed through a direct API request.
