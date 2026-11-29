# Streama Home-Server Hosting Assessment

> **Security notice.** This document deliberately excludes device serial numbers, MAC addresses, IP addresses, account names, credentials, router settings, and backup locations. Do not add those details to source control, chat, or public documentation.

## Decision summary

The reviewed **WD My Cloud Home** appliance is **not suitable as the primary Streama application server, public database host, or public callback endpoint**. Western Digital positions My Cloud Home as simple personal cloud storage and distinguishes it from a NAS; it is not a supported general-purpose Linux host for Streama’s Node 22 application runtime, managed process lifecycle, reverse proxy, WebSocket transport, OAuth callbacks, provider webhooks, database operations, or security patching. [1]

The appliance may be evaluated as a **secondary encrypted backup destination only** after a complete restore exercise succeeds. It must not be publicly exposed, port-forwarded, or treated as the only copy of production data. Western Digital’s current lifecycle policy lists support for the My Cloud Home line through December 2027, which reinforces that it should not become Streama’s core long-term production infrastructure. [2]

| Streama responsibility | WD My Cloud Home role | Decision |
|---|---|---|
| Run Node/Express, tRPC, and WebSockets | General-purpose runtime required | **Not supported** |
| Host MySQL/TiDB production data | Database operations, backups, recovery, and patching required | **Not supported** |
| Receive OAuth, payment, or webhook callbacks | Stable public HTTPS, reverse proxy, firewall, and observability required | **Not supported** |
| Host LiveKit | Dedicated realtime deployment and connectivity requirements | **Not supported** |
| Store an encrypted backup copy | Optional, after tested restore and owner approval | **Possible backup role only** |

## Recommended owner-operated architecture

Use a separate always-on computer—such as a mini PC, desktop, server, or managed VM—with a supported Linux operating system as the Streama host. Keep the My Cloud Home appliance isolated from public traffic and use it only for encrypted backup copies if validation succeeds.

```text
Internet
   │
   ├── DNS + stable public HTTPS domain
   │
Reverse proxy / TLS termination
   │
Always-on Linux Streama host
   ├── Node 22 Streama service, process supervision, /healthz monitoring
   ├── Database connection with encrypted off-machine backups
   ├── OAuth and provider callback routes
   └── External LiveKit, PayPal, Stripe, Pinata, and catalog providers
          │
          └── Optional encrypted backup copy to My Cloud Home after restore testing
```

The application server requires a stable public HTTPS address, controlled firewall and router/tunnel configuration, automatic restart, operating-system patching, monitoring, independent backups, recovery testing, and an owner-approved incident process. The permanent HTTPS domain must be registered with OAuth and payment providers before callbacks can work.

## Prerequisites before an owner-run deployment runbook

The owner must first confirm the operating system of the separate host, continuous 24/7 availability, router and DNS control, whether the network has a usable public ingress path rather than carrier-grade NAT, a planned domain name, backup responsibility, and acceptance of the security and uptime duties. A final production runbook will then tailor the reverse-proxy, process supervisor, database, backup, firewall, monitoring, and callback steps to that machine.

## References

[1] [Western Digital — My Cloud Home](https://www.westerndigital.com/products/cloud-storage/wd-my-cloud-home)

[2] [Western Digital — Product Lifecycle Policy](https://www.westerndigital.com/support/software/product-life-cycle-policy)
