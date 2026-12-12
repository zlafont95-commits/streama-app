# Streama Home-Server Hosting Assessment

> **Security notice.** This document deliberately excludes device serial numbers, MAC addresses, IP addresses, account names, credentials, router settings, and backup locations. Do not add those details to source control, chat, or public documentation.

**Copyright © 2026 Zachary Lafontaine. All rights reserved.** Streama is proprietary and confidential software. This document is an internal architecture assessment. Cited vendor documentation remains subject to each vendor’s applicable terms and licenses.

## Decision summary

The reviewed **WD My Cloud Home** appliance is **not suitable as the primary Streama application server, public database host, or public callback endpoint**. Western Digital positions My Cloud Home as simple personal cloud storage and distinguishes it from a NAS; it is not a supported general-purpose Linux host for Streama’s Node 22 application runtime, managed process lifecycle, reverse proxy, WebSocket transport, OAuth callbacks, provider webhooks, database operations, or security patching. [1]

The appliance may be evaluated as a **secondary encrypted backup destination only** after a complete restore exercise succeeds. It must not be publicly exposed, port-forwarded, or treated as the only copy of production data. Western Digital’s current lifecycle policy lists support for the My Cloud Home line through December 2027, which reinforces that it should not become Streama’s core long-term production infrastructure. [2]

A separate owner-operated home server can host Streama for controlled staging or a small production launch, but it is not equivalent to Railway or Cloudflare Workers + Containers. It supplies compute under the owner’s control, but not managed uptime, automatic failover, database operations, deployment rollback, monitoring, or incident response. A commercial deployment requires the owner to accept continuous operations, ISP and power risk, security maintenance, backups, and payment-webhook reliability responsibility.

| Streama responsibility | WD My Cloud Home role | Decision |
|---|---|---|
| Run Node/Express, tRPC, and WebSockets | General-purpose runtime required | **Not supported** |
| Host MySQL/TiDB production data | Database operations, backups, recovery, and patching required | **Not supported** |
| Receive OAuth, payment, or webhook callbacks | Stable public HTTPS, reverse proxy, firewall, and observability required | **Not supported** |
| Host LiveKit | Dedicated realtime deployment and connectivity requirements | **Not supported** |
| Store an encrypted backup copy | Optional, after tested restore and owner approval | **Possible backup role only** |

## Recommended owner-operated architecture

Use a separate always-on Linux computer—such as a mini PC, desktop, server, or managed VM—with supported security updates as the Streama host. Keep the My Cloud Home appliance isolated from public traffic and use it only for encrypted backup copies if validation succeeds.

```text
Internet
   │
   ├── DNS + stable public HTTPS domain
   │
Cloudflare Tunnel or reverse proxy / TLS termination
   │
Always-on Linux Streama host
   ├── Node 22 Streama service, process supervision, /healthz monitoring
   ├── Private database connection with encrypted off-machine backups
   ├── OAuth and provider callback routes
   └── External LiveKit, PayPal, Stripe, Pinata, and catalog providers
          │
          └── Optional encrypted backup copy to My Cloud Home after restore testing
```

Cloudflare documents that Tunnel uses an outbound-only connector. This lets the owner block direct inbound access to the home origin while traffic is routed through Cloudflare’s network. [3] Tunnel can protect Streama’s HTTP/API origin, but it is not a substitute for the LiveKit media network.

The application server requires a stable public HTTPS address, controlled firewall and router or tunnel configuration, automatic restart, operating-system patching, monitoring, independent backups, recovery testing, and an owner-approved incident process. The permanent HTTPS domain must be registered with OAuth and payment providers before callbacks can work.

## LiveKit boundary

The safest initial home-hosted design keeps LiveKit Cloud as the production video service. Self-hosting LiveKit is a separate infrastructure project. LiveKit’s deployment guidance requires a domain, a trusted CA-signed SSL certificate, HTTPS termination through a load balancer or reverse proxy, and additional WebRTC/TURN networking. Self-signed certificates do not work. The guidance also calls out UDP connectivity, public-IP discovery, TURN configuration, and bandwidth considerations. [4]

A home ISP connection can make these requirements fragile because of carrier-grade NAT, dynamic addressing, restrictive upload capacity, or restrictive firewall policies. If the owner later self-hosts LiveKit, it requires a dedicated media host, public networking plan, TURN/TLS configuration, monitoring, and a separate two-user and multi-network validation run. The Streama client must continue to receive only server-issued, room-scoped credentials.

## Payment and webhook boundary

Stripe requires registered webhook endpoints to be publicly accessible HTTPS URLs. Stripe also requires signature verification using the raw request body and the endpoint signing secret, and recommends returning a successful 2xx response quickly before complex processing. [5] PayPal requires the same operational discipline: the deployed HTTPS callback must be stable, reachable from the provider, and verified with the provider’s signature mechanism before fulfillment.

A home server can satisfy this only if the tunnel, domain, power, ISP connection, DNS, and service supervisor remain available continuously. A brief outage can delay asynchronous payment events. Streama must continue to treat provider confirmation—not a browser return URL—as the source of truth for fulfillment.

## Security requirements

The host must use SSH keys rather than password login, a non-root deployment account, least-privilege service users, a host firewall, automatic security patching, encrypted disks, and a separate administrative path. Secrets must be injected through the host’s secret store or protected environment files with owner-only permissions; they must not be placed in the repository, client bundle, Docker image layers, public backups, or Cloudflare configuration visible to ordinary users.

The database, Redis if later required, LiveKit credentials, payment secrets, webhook signing secrets, OAuth secrets, and storage credentials must remain server-side. Public traffic should reach only the reverse proxy or tunnel connector. Logs must redact authorization headers, cookies, tokens, payment identifiers, banking information, and full webhook payloads where they contain personal data.

Backups must be encrypted before leaving the home network, retained in more than one physical location, monitored for freshness, and restored periodically in a clean environment. A backup that has never passed a restore test is not a release safety mechanism.

## Reliability and capacity risks

The owner must verify upload bandwidth, latency, data caps, public hostname stability, power resilience, router support, and ISP terms. Home connections commonly have asymmetric upload capacity, dynamic addressing, CGNAT, or short outages. These risks affect API availability, media uploads, webhook delivery, and administrative access.

For a commercial launch, add external uptime monitoring, alert delivery through a separate channel, resource and disk-capacity alerts, database health checks, certificate-expiry alerts, and a tested emergency maintenance procedure. The deployment should have a documented way to fail closed when the database, payment provider, LiveKit, or storage provider is unavailable.

## Prerequisites before an owner-run deployment runbook

The owner must first confirm:

1. The separate host’s operating system and supported patching lifecycle.
2. Continuous 24/7 availability, UPS or equivalent power protection, and physical access.
3. Router and DNS control, including whether the network has a usable public ingress path or requires an outbound tunnel.
4. The planned domain and stable HTTPS hostname for OAuth and payment callbacks.
5. A separate encrypted backup destination and a scheduled restore test.
6. Acceptance of the security, uptime, monitoring, incident-response, and provider-webhook duties.
7. Whether LiveKit Cloud remains external or a separately funded self-hosted media service is being proposed.

A final production runbook should be created only after these answers are confirmed. It must tailor reverse-proxy, process-supervisor, database, backup, firewall, monitoring, and callback steps to the selected machine. No production payment, OAuth, database, or LiveKit secret should be copied to a home machine before that review passes.

## Decision

Home hosting is acceptable as a controlled staging option after the owner confirms the machine, public network path, DNS/domain control, backup destination, and willingness to operate the system. It is not approved as Streama’s commercial production deployment by this assessment alone. The current preferred production posture remains managed application hosting plus LiveKit Cloud, with the home server reserved for private backup, development, or disaster-recovery rehearsal unless the owner explicitly accepts the operational burden.

## References

[1] [Western Digital — My Cloud Home](https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home)

[2] [Western Digital — Product Lifecycle Policy](https://www.westerndigital.com/support/software/product-life-cycle-policy)

[3] [Cloudflare — Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/)

[4] [LiveKit — Deploying LiveKit](https://docs.livekit.io/transport/self-hosting/deployment/)

[5] [Stripe — Receive Stripe events in your webhook endpoint](https://docs.stripe.com/webhooks)
