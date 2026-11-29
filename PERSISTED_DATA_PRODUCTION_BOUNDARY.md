# Streama Persisted Data and Provider Boundary

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Production Rule

Every active Streama feature must render or mutate only **authenticated persisted records**, **verified provider responses**, or a clear **unavailable** state. The application must not generate catalog items, identity, statistics, entitlements, activity, notifications, rewards, timestamps, or provider results for display as real data.

| Feature category | Production source or boundary | Deployment status |
|---|---|---|
| Account, profile, avatars, cover images, playlists, preferences | Account-owned MySQL records plus server-side S3 storage | Repository-ready |
| Direct messages, group chat, friendships, shared activity | Authenticated, recipient/member-scoped MySQL records | Repository-ready |
| Creator music, videos, podcasts, and published media | Persisted creator-media records with authorization checks | Repository-ready for creator-owned media |
| Payments and subscriptions | Stripe or PayPal provider verification plus transactional fulfillment | Provider-gated until live plans, webhook registration, and account activation are complete |
| Licensed catalog, discovery, search, music/video streaming | Licensed catalog provider required | Explicitly unavailable until a provider is contracted and configured |
| Licensing and entitlement issuance | Licensing provider and persisted entitlement model required | Explicitly unavailable |
| Push delivery | Secure server-owned push provider required | Explicitly unavailable; persisted in-app notifications remain available |
| LiveKit calls | Server-issued token after accepted invitation and active-call verification | Requires real-device two-user validation |
| Cross-app/OAuth integrations | Persisted connection records and provider OAuth required | Explicit provider boundary; browser-supplied tokens are prohibited |
| Points, rewards, referrals, and payment fulfillment | Provider-verified or transactional, idempotent database events | Repository-ready only for audited event paths |
| Companion battles and breeding outcomes | Atomic outcome and offspring transactions required | Explicitly unavailable until transactional implementation exists |

## Validation

The release gate runs TypeScript checks, the full Vitest suite, and the production build. The repository-wide no-mock inventory protects active client, server, shared-schema, and runtime configuration source against known fabricated-data and placeholder markers, while focused boundary tests protect the high-risk provider and authorization paths.

External gates are not implementation failures. They must remain visible as unavailable until the required provider configuration or manual validation is complete.
