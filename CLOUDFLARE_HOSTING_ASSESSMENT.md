# Cloudflare Hosting Assessment for Streama

> **Proprietary and confidential.** Copyright © 2026 **Zachary Lafontaine**. All rights reserved. Streama’s source code, product design, documentation, trademarks, and associated intellectual property may not be copied, modified, deployed, distributed, sublicensed, reverse engineered, or used commercially without Zachary Lafontaine’s prior written permission and a signed licensing agreement. Licensing inquiries: **zlafont95@gmail.com**.

**Assessment date:** August 22, 2026  
**Status:** Architecture assessment complete; no Cloudflare account, domain, secrets, provider credentials, or production deployment has been changed.

## Read-only account inventory

On August 22, a read-only Cloudflare account inventory found **no uploaded Worker scripts**. It found one zone, `streampointapp.com`, but that zone is **pending**: Cloudflare assigns `aryanna.ns.cloudflare.com` and `drew.ns.cloudflare.com`, while the observed authoritative nameservers remain with AWS. A read-only Containers API request was then rejected with Cloudflare error **1000**, stating that the account does not have access to Cloudflare Containers and that deployment requires a Workers Paid plan. After the owner reported Cloudflare was ready, a second read-only verification returned the same Containers error and the same `pending` zone state. Therefore, Streama must not create a Worker route, modify DNS, change payment webhook URLs, or update OAuth callbacks until the owner activates the appropriate entitlement, completes nameserver delegation, and confirms the intended production domain. The zone currently reports the **Free Website** plan, while Cloudflare documents Containers as a Workers Paid plan capability. [2]

## Executive decision

**Cloudflare is not a drop-in equivalent to Railway for the current Streama runtime.** It can host Streama, but the appropriate production path is **Cloudflare Workers + a Cloudflare Container running Streama’s existing Node/Express server**, not a simple Cloudflare Pages upload and not an unvalidated direct Worker rewrite.

Cloudflare Workers can run Express with Node compatibility, but Streama currently has a Node HTTP server, `ws` server lifecycle, Express middleware, external MySQL/TiDB access via `mysql2` and Drizzle, server-owned PayPal and Stripe workflows, OAuth callbacks, and LiveKit token services. Moving that entire server directly to a Worker would require a compatibility and realtime redesign. Cloudflare Containers are designed for existing Linux/container images, run behind a Worker and Durable Object, and can preserve the Node runtime while adding Cloudflare-specific lifecycle and routing code. [1] [2] [3]

> **Recommendation:** Treat Cloudflare Containers as a deliberate production migration, not a quick workaround for Railway’s account/service-capacity issue. Keep the verified Streama build unchanged until the owner confirms a Cloudflare account, paid Containers entitlement, domain plan, secret-management path, and deployment approval.

## Platform fit

| Deployment option | Fit for current Streama | Why | Decision |
|---|---|---|---|
| **Cloudflare Pages only** | No | Pages can publish the Vite static client, but it does not replace Streama’s Express API, payment webhooks, OAuth callback handling, token issuance, database access, or Node WebSocket server. | Do not use as the sole production host. |
| **Direct Cloudflare Worker rewrite** | Conditional, high migration effort | Cloudflare documents Express support through the Worker Node compatibility layer, but Streama’s Node HTTP startup, `ws` upgrade handling, and MySQL-oriented server architecture still require a full compatibility proof and likely runtime changes. [1] | Not the launch path. Consider only as a later edge-native refactor. |
| **Cloudflare Worker + Container** | Yes, conditional | A Worker routes requests through a Durable Object to a Linux container. The container can run existing runtime images and custom Node dependencies, while Cloudflare handles global request routing and lifecycle. [2] [3] | **Recommended Cloudflare migration path.** |
| **Cloudflare Durable Objects for realtime rewrite** | Conditional, feature-specific | Durable Objects offer coordinated, hibernatable WebSocket endpoints, but adopting them would replace—not transparently host—Streama’s current `ws` semantics and requires a dedicated realtime migration. [4] | Future optimization, not a prerequisite for container migration. |

## Streama-specific implications

| Streama capability | Cloudflare-compatible approach | Migration condition |
|---|---|---|
| React/Vite application shell | Serve static assets through a Worker or from the container; preserve Streama’s current immutable-asset and fresh-shell headers. | Re-run the existing static-serving cache regressions after packaging. |
| Express and tRPC API | Run the current Node process inside the container, proxy through a Worker/Container Durable Object boundary. | Add a Cloudflare request router and container health/readiness validation. |
| Node WebSocket server | Preserve the tested Node `ws` server inside the container initially; do not replace it with a Worker WebSocket API without a protocol migration. | Validate reconnect, delivery, authorization, cleanup, and multi-account behavior through Cloudflare’s proxy path. |
| LiveKit | Keep LiveKit as the media provider; Streama continues to issue server-owned tokens and browser clients connect to the configured LiveKit endpoint. | Validate two-account calling after deployment. |
| MySQL/TiDB and Drizzle | Retain the approved external database connection; do not silently migrate persisted production data to D1. | Verify network connectivity, TLS, connection behavior, and migration policy before cutover. |
| PayPal/Stripe webhooks | Route public HTTPS webhook paths through the Worker to the container, preserving signature verification and idempotent persistence. | Update provider webhook URLs only after the permanent Cloudflare hostname passes `/healthz` and controlled webhook validation. |
| Manus OAuth dependency | This must be independently verified for the Cloudflare hostname and callback URL. | Do not treat the present preview OAuth 403 as resolved by migration. |
| Secrets | Use Cloudflare-managed secrets/bindings for Worker configuration and an approved container secret-injection mechanism. | Never commit, paste, log, or duplicate provider credentials in source or documentation. |

## Material constraints and launch risks

Cloudflare Containers are available on the Workers Paid plan and are controlled through a Worker and Durable Object. Containers are demand-started; documentation notes typical cold starts can be in the 1–3 second range, default container sleep is 10 minutes of inactivity, disk is ephemeral after sleep, and SIGTERM must be handled for graceful shutdown. Streama already has idempotent SIGTERM/SIGINT shutdown coverage, but its deployment packaging and Cloudflare lifecycle need direct validation. [2] [3]

Cloudflare Workers and Durable Objects provide their own WebSocket patterns. Durable Objects are well-suited to coordinated, long-lived connections and can hibernate without disconnecting clients, but that is an architectural alternative to the existing Node `ws` server, not proof of wire compatibility. [4] Workers also have plan-specific request, CPU, memory, environment-variable, and startup constraints, which must be reviewed against actual traffic and bundle measurements before production selection. [5]

## Recommended migration sequence

1. **Owner authorization and account readiness.** Confirm a Cloudflare account with Workers Paid plan and Containers availability. Complete the pending `streampointapp.com` nameserver delegation only when the owner approves DNS changes.
2. **Cloudflare-specific packaging.** Add a reviewed `Dockerfile`, Worker/Container router, Wrangler configuration, and CI scripts. The current project has no custom Dockerfile; one must be created only after following the container deployment contract.
3. **Secret and callback planning.** Configure secrets in Cloudflare’s managed interface. Stage distinct preview and production values. Do not move or expose credentials in source.
4. **Non-production deployment.** Deploy a Cloudflare preview endpoint, run `/healthz`, static-cache, authenticated API, OAuth callback, WebSocket, and LiveKit tests.
5. **Provider reconfiguration.** Only after the permanent hostname passes the above checks, register PayPal/Stripe webhook URLs and update approved OAuth callback configuration.
6. **Controlled cutover.** Keep the existing verified deployment path available until Cloudflare has passed payment, realtime, device, and rollback checks. Do not destroy Railway resources or mutate provider URLs without explicit owner approval.

## Required owner decisions before implementation

| Decision | Why it is required |
|---|---|
| Confirm Cloudflare as the selected production target | The migration adds Cloudflare-specific Worker, Durable Object, container, and operational configuration. |
| Confirm a Workers Paid plan with Containers access | Cloudflare documents Containers as a Workers Paid plan capability. [2] |
| Confirm the intended custom domain and DNS authority | OAuth and payment webhook callbacks must use a stable, verified HTTPS hostname. |
| Provide account access through the approved secure connection flow | Deployment, secret entry, and DNS changes cannot be completed safely from public chat. |
| Approve a Cloudflare staging deployment before cutover | The existing application must pass provider and realtime validation before any production switch. |

## References

[1]: https://developers.cloudflare.com/workers/tutorials/deploy-an-express-app/ "Cloudflare Workers: Deploy an Express.js application"

[2]: https://developers.cloudflare.com/containers/ "Cloudflare Containers overview"

[3]: https://developers.cloudflare.com/containers/platform-details/architecture/ "Cloudflare Containers lifecycle"

[4]: https://developers.cloudflare.com/durable-objects/best-practices/websockets/ "Cloudflare Durable Objects: Use WebSockets"

[5]: https://developers.cloudflare.com/workers/platform/limits/ "Cloudflare Workers limits"
