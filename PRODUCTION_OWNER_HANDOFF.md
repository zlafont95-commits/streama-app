# Streama Production Owner Handoff

> **Code state:** The latest release validation passed with **275 test files**, **1,723 tests**, three intentional opt-in provider checks skipped, zero TypeScript errors, and a successful production build. Streama’s remaining launch work is primarily account-controlled, provider-controlled, or real-device validation; it should not be simulated in source.

## What Is Complete in the Repository

| Area | Verified state |
|---|---|
| Core application | Persisted-data and provider-boundary architecture, authenticated private realtime transport, production health endpoint, graceful shutdown, behaviorally verified static-asset cache policy, busy-port recovery, OAuth callback error handling, credential-safe storage-proxy failure handling, a server-owned pet-companion model with member-confirmed navigation, a distinct consent-controlled project-wide Streama Assistant, account-scoped Pet MemeCard plus versioned legal acceptance foundations, and an owner-only non-sensitive external-service configuration view with read-only provider checks and fail-closed companion outcome-policy regression coverage are implemented. |
| Visual system | Onyx glass shell, shared cards, Home, Discover, Music, Video, Podcast, Advanced Search, and Playlist experiences are polished with no-white-text palette rules and accessibility regression coverage. |
| Payments | Server-owned pricing, provider-verification fulfillment, PayPal live product and four live billing plans, and Stripe/PayPal checkout code are implemented. |
| Realtime and video | Authenticated WebSocket boundaries, LiveKit server-issued tokens, accepted-friend invitations, availability consent, and a two-user test runbook are implemented. |
| Offline and PWA | Service-worker lifecycle, safe GET-only caching, authenticated API/tRPC cache exclusion, no simulated background sync, and readiness checks are implemented. |
| Release quality | Full `pnpm release:check` has passed at the stated baseline; release-only external provider checks are intentionally opt-in; `pnpm audit --prod` reports zero production dependency vulnerabilities. |

## Owner Actions in Required Order

### 1. Authenticate Railway and Recover Deployment Capacity

The reviewed official Railway agent tooling is installed locally, but its CLI has no authenticated account yet. Complete the open Railway OAuth page, then let the CLI session finish. The Railway project is blocked by a **100-service limit**, so open the service list and identify only clearly unused, duplicate, or abandoned services.

> Do not delete a service with a production domain, a database, a volume, or an unclear purpose. Send its name, status, and visible purpose for review before approving deletion.

### 2. Configure Railway and Deploy

Follow `RAILWAY_ENVIRONMENT_VARIABLES.md` and `RAILWAY_LATEST_BUILD_DEPLOYMENT.md`. The key Railway values are:

| Railway setting | Required value |
|---|---|
| Build command | `pnpm build` |
| Start command | `pnpm start` |
| Health check | `/healthz` |
| Runtime | Node.js 22+ |
| `NODE_ENV` | `production` |

Do not set `PORT`; Railway supplies it. Do not save an empty `VITE_FRONTEND_FORGE_API_KEY=` assignment, which caused the previous Railway variable-injection failure.

### 3. Validate the Deployed Service

After Railway reports success, verify `https://<railway-domain>/healthz`, then the public home page, then an authenticated route. The preview browser check found that the external Manus OAuth service returned CloudFront **403** before sign-in could complete; revalidate this after the external OAuth endpoint recovers and after the Railway callback URL is approved.

### 4. Activate PayPal Webhook Verification

Once the Railway HTTPS URL is stable, register the PayPal live webhook callback in the PayPal dashboard and add the returned `PAYPAL_WEBHOOK_ID` to Railway. Then run one controlled subscription approval. Treat a payment as successful only after provider verification and server persistence—not a browser redirect.

### 5. Complete Stripe Only If It Is a Launch Payment Option

Connect the intended Stripe account and register its deployed webhook. Set the live `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `VITE_STRIPE_PUBLISHABLE_KEY` only in Railway Variables. Keep Stripe unavailable if its account or webhook is not ready; do not use placeholder credentials.

### 6. Finalize Music-Catalog Rights

Wait for written Tuned Global commercial terms. Configure only the approved credentials, territories, rights scope, catalog delivery, and moderation rules. Do not publish commercial catalog media without written rights.

### 7. Perform Manual Release Evidence Checks

Use two separate authenticated accounts to complete the LiveKit test runbook. On a real device, complete PWA install, offline, recovery, and cache-persistence checks. Verify authenticated multi-device realtime updates, playback boundaries, and subscription notifications.

## Handoff Files

| File | Purpose |
|---|---|
| `CURRENT_LAUNCH_TODO.md` | Concise active launch checklist. |
| `LAUNCH_BLOCKERS.md` | Evidence-backed external deployment and provider blockers. |
| `RAILWAY_LATEST_BUILD_DEPLOYMENT.md` | Railway service and deployment workflow. |
| `RAILWAY_ENVIRONMENT_VARIABLES.md` | Secure Railway variables walkthrough. |
| `LIVEKIT_TWO_USER_VALIDATION_RUNBOOK.md` | Two-person LiveKit evidence checklist. |
| `COMPANION_AI_GOVERNANCE.md` | Companion scope, prompt-data, retention, non-autonomy, fallback, and deployment-validation boundaries. |
| `STREAMA_AI_ASSISTANT_GOVERNANCE.md` | Separate assistant consent, bounded learning, memory, retention, non-autonomy, and launch-validation boundaries. |
| `STREAMA_FULL_INTEGRATION_READINESS_MATRIX.md` | Evidence-based readiness matrix covering all 66 active feature-router integrations and the core runtime platforms. |
| `PET_MEMECARD_ACTIVATION_GATES.md` | Provider, settlement, payout, print, grading, provenance, tax, rights, refund, and legal-compliance gates for Pet MemeCard activation. |
| `SUPPLIED_UI_PRIMITIVE_MERGE.md` | Minimal-change compatibility record for the supplied Tabs, Checkbox, Label, Select, Input, Badge, and Card primitives. |

---

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**  
Streama is proprietary and confidential software.
