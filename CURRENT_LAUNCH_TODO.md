# Streama Current Launch TODO

> **Current status date:** August 18, 2026. This is the active launch checklist. It supersedes the sprawling historical task list for day-to-day launch management; `todo.md` remains the immutable implementation history.

## Verified Completed Work

- [x] Replace active production mock, simulated, seeded, and placeholder data paths with persisted data, verified provider results, or clear unavailable states.
- [x] Implement authenticated tRPC, persisted MySQL/TiDB workflows, private mutation-only realtime invalidations, and authorization-boundary regression coverage across active Streama features.
- [x] Configure PWA, service-worker lifecycle behavior, Capacitor app metadata, restricted authenticated API caching, and production-safe native privacy declarations.
- [x] Move the Capacitor CLI to development tooling and verify `pnpm audit --prod` reports zero production dependency vulnerabilities; the former UUID advisory was isolated to the non-runtime native build CLI path.
- [x] Implement the Evo companion experience, including account-time pet selection, safe cross-page roaming, persistent progression, user-invoked contextual AI guidance, companion dashboard, and readiness-only collectibles.
- [x] Implement consent-first companion multiplayer presence, invitations, battles, and up-to-three-parent breeding persistence; unsafe outcome resolution remains deliberately unavailable until it has atomic verified transactions.
- [x] Configure LiveKit Cloud with server-issued tokens, opaque room identifiers, accepted-friend invitations, consented availability, and a two-user validation runbook.
- [x] Configure Pinata-backed IPFS uploads as an administrator-only, real provider workflow with loading feedback, success/error notifications, and regression coverage.
- [x] Implement server-owned payment pricing, Stripe hosted checkout integration, PayPal order and subscription flows, provider-verification fulfillment, private payment refresh, and signed-webhook handling code.
- [x] Create and configure four live, active PayPal billing plans: Student Monthly (USD 4.99), Premium Monthly (USD 9.19), Premium Yearly (USD 89.19), and Family Monthly (USD 14.99).
- [x] Verify the four configured PayPal plan IDs with read-only live PayPal API calls, including active status, USD pricing, and billing intervals; no customer subscription was created during verification. Future live checks require the explicit `RUN_PAYPAL_LIVE_PLAN_VERIFICATION=true` flag so normal release validation stays deterministic.
- [x] Complete full release validation: TypeScript check, **282 passing test files**, **1,806 passing tests**, **14 skipped opt-in/provider-boundary tests**, and production build. The latest validation includes the integrated Onyx motion, companion pet visual compatibility layer, mounted feature-surface route-integrity coverage, lazy-module existence coverage, duplicate-route coverage, normalized-path coverage, secret-safe deployment-variable preflight coverage, and the merged feature-navigation/access contracts.

## Remaining Repository-Owned Work

- [ ] Implement atomic, idempotent battle and breeding outcome transactions only after a verified server-owned gameplay policy is defined; until then, outcome resolution must remain unavailable rather than simulated. A non-activating owner/legal review draft is recorded in `COMPANION_MULTIPLAYER_OUTCOME_POLICY_DRAFT.md`.
- [ ] Raise meaningful runtime coverage from the freshly measured 6.40% statement baseline. The latest release run completed with 282 passing test files, 1,806 passing tests, and 14 intentional opt-in/provider-boundary skips. WebSocket manager and provider-verified payment fulfillment coverage now replace low-value assertions; service-worker tests exclude authenticated API/tRPC caching, unimplemented background synchronization, and async registration cleanup leaks; server shutdown is idempotent for SIGTERM and SIGINT; a public non-cached readiness probe is available at `/healthz`; fingerprinted build assets are cached without caching the app shell. The latest recovery improvements behaviorally verify busy-port detection, bounded fallback selection, deterministic exhaustion failure, invalid deployment-port rejection, OAuth callback parameter validation, identity persistence, session issuance, missing-identity failure, provider-error containment, storage-proxy credential non-disclosure across failure and redirect paths, immutable-asset versus fresh-shell cache behavior, pet-companion model non-autonomy, fallback visibility, confirmed internal navigation, active signature-skill selection independent of persisted record order, a separate opt-in project-wide assistant with account-scoped feedback and clear-memory controls, a deprecation-safe authenticated logout boundary, complete registry coverage for 66 active feature-router platform connections including owner-only non-sensitive external-service settings and read-only provider authorization checks, Pet MemeCard/legal acceptance server boundaries, the supplied UI primitive compatibility contract, integrated Pet3DRenderer/ParticleSystem/PetCard visual APIs, mounted lazy-route coverage, lazy-module existence coverage, duplicate-route coverage, normalized-path coverage, secret-safe deployment-variable preflight coverage, merged feature-navigation/access coverage, and the LiveKit private-room insert-result correction. Next prioritize critical recovery paths through behavioral tests rather than superficial coverage-only assertions.
- [ ] Re-run the full release gate after every repository change and keep the verified baseline at or above 1,714 tests.

## Provider and Commercial Activation Gates

- [x] Strengthen the existing authenticated companion experience with verified unique skill tracks, persistent growth, explicit `gpt-5-mini` server-owned guidance, safe model-unavailable fallback disclosure, and member-confirmed internal navigation. Governance and residual validation gates are documented in `COMPANION_AI_GOVERNANCE.md`.
- [x] Add a separate account-owned Streama Assistant with opt-in enablement, optional feedback learning, server-only `gpt-5-mini` guidance, allowlisted internal destinations, clear-memory controls, and no autonomous actions. Pets, their progression, and their distinct skills remain independent. Governance and residual validation gates are documented in `STREAMA_AI_ASSISTANT_GOVERNANCE.md`.
- [x] Unify the pet companion and Streama Assistant into one companion-led conversation surface while preserving separate consent, persistence, prompt boundaries, pet identity, progression, and unique skill tracks; remove the duplicate standalone overlay.
- [x] Merge the Pet MemeCard card, caption, listing-intent, trade, print-request, grading-request, QR, holograph, provenance, and marketplace-intent foundations. Add versioned Terms & Conditions and Privacy Policy acceptance enforced server-side for Pet MemeCard operations. Provider settlement, payout, print, grading, provenance, tax, refund, and legal activation gates are documented in `PET_MEMECARD_ACTIVATION_GATES.md`.
- [ ] Proceed with the assessed Cloudflare Workers + Container migration path only after Workers Paid Containers entitlement, pending `streampointapp.com` nameserver delegation, custom-domain plan, and staging approval are confirmed; the account currently has no Worker scripts, and the architecture and no-secret migration boundary are documented in `CLOUDFLARE_HOSTING_ASSESSMENT.md`.
- [ ] Resolve the Railway project’s 100-service quota and the managed empty `VITE_FRONTEND_FORGE_API_KEY` injection issue through the platform or project administrator.
- [ ] Deploy the validated Streama build after the Railway blockers are cleared.
- [ ] Register the production PayPal webhook against the deployed HTTPS callback URL and set `PAYPAL_WEBHOOK_ID` for signature verification.
- [ ] Conduct a controlled PayPal subscription approval and webhook verification after deployment, without treating browser return parameters as proof of payment.
- [ ] Link and verify the PayPal business bank account in the PayPal Wallet; this must be completed in PayPal and no banking data may be stored in Streama.
- [ ] Complete the live Stripe account connection and Stripe webhook setup if Stripe must remain a launch payment option.
- [ ] Obtain written Tuned Global commercial licensing terms, then configure only the approved catalog credentials, rights scope, territory rules, and content-delivery integration.

## Required Manual Release Validation

- [ ] Run the real-device PWA install, offline, recovery, and cache-persistence checklist.
- [ ] Run the authorized two-user LiveKit call checklist, covering invite acceptance, camera/microphone permission, join, reconnect, end-call, and privacy behavior.
- [ ] Run multi-device authenticated realtime validation for private account updates, payments, subscriptions, playlists, social interactions, and offline fallback behavior.
- [ ] Perform browser-based signed-in navigation, responsive-layout, and accessibility validation across production routes using real persisted or provider-backed data.
- [ ] Perform a launch go/no-go review after deployment, webhook registration, payment-provider validation, content-rights approval, and manual device validation are complete.

## Operating Rules

- [x] Do not introduce mock, simulated, fabricated, seeded, or placeholder production data.
- [x] Do not expose provider credentials, payment secrets, tokens, banking details, LiveKit secrets, or Pinata credentials to clients or source control.
- [x] Do not mark a payment, subscription, entitlement, or points award complete until the relevant provider confirms it and the server persists the verified result.
- [x] Do not publish commercial catalog media until rights, territorial availability, moderation, and provider approval are in place.
- [x] Preserve all existing regression coverage; do not reduce the current expanded test baseline.

## Current Go/No-Go Assessment

The repository is **code-validated for the implemented scope**, and the PayPal subscription catalog is configured and live. It is **not ready to publish** until the deployment, webhook, payment-account, licensing, and real-device validation gates above are resolved. Those gates are deliberately explicit so the application does not present unavailable provider capabilities as working features.

---

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**  
Streama is proprietary and confidential software. This checklist is an internal launch-management record.
