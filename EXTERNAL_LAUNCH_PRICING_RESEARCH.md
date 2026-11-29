# Streama External Launch Pricing Research

**Research date:** August 27, 2026. Prices are provider-published list prices and may exclude taxes, overages, regional differences, and negotiated discounts. Confirm at checkout before purchase.

**Document ownership:** © 2026 Zachary Lafontaine. All rights reserved. This confidential research supports Streama launch planning and may be shared privately with authorized advisers or prospective providers for evaluation only. It grants no right to Streama software, trademarks, provider accounts, payment credentials, catalogue rights, or user data. Launch contact: [zlafont95@gmail.com](mailto:zlafont95@gmail.com).

## Hosting and realtime findings

| Provider | Official current finding | Source |
|---|---|---|
| Railway | Free trial includes $5 for 30 days. Free has $1 monthly usage credit. Hobby is $5/month including $5 usage credit; Pro is $20/month including $20 usage credit. Resource consumption is billed per second, with published memory, CPU, volume, egress, and object-storage rates. | [Railway Pricing](https://railway.com/pricing) |
| Cloudflare Containers | Containers require the $5/month Workers Paid plan. The plan includes 25 GiB-hours of memory, 375 vCPU-minutes, and 200 GB-hours disk per month; beyond that, memory, CPU, and disk are usage-billed. Container egress has a 1 TB North America/Europe included allotment with regional rates above it. | [Cloudflare Containers Pricing](https://developers.cloudflare.com/containers/pricing/) |
| Hetzner Cloud | Hetzner advertises cost-optimized cloud instances for low-to-medium CPU workloads, with a monthly price cap and hourly billing. It provides Linux images, stateful firewalls, private networks, backups, snapshots, and an API; instance capacity/availability varies by location. | [Hetzner Cost-Optimized Cloud](https://www.hetzner.com/cloud/cost-optimized/) |
| LiveKit Cloud | The Build plan is $0/month; Ship starts at $50/month; Scale starts at $500/month. The page lists included WebRTC minutes, connection limits, data transfer, support levels, and overage rates. LiveKit notes that its media server and Agents framework are open source and may also be self-hosted. | [LiveKit Pricing](https://livekit.io/pricing) |

## Applicability to Streama

Streama’s production architecture needs a stable HTTPS host for the Node/Express server, OAuth return route, signed payment webhooks, tRPC APIs, private WebSocket traffic, and the database connection. The project currently has a verified LiveKit key/secret pair, but still requires the two-user mobile/browser acceptance, join, reconnect, and end-call validation. Railway’s current 100-service project quota prevents service creation; the connected Cloudflare account lacks Containers entitlement and its intended zone remains pending. The cost-optimized Hetzner offer is a potential third-party VM alternative, but it moves operating-system hardening, reverse-proxy, backups, monitoring, and incident responsibility to the owner.

## Domain, data, observability, and storage findings

| Provider | Official current finding | Source |
|---|---|---|
| Cloudflare Registrar | Offers at-cost registration and renewal, free DNS, free CDN, free SSL, WHOIS redaction, and universal DNSSEC. Exact domain cost depends on the chosen TLD and is shown in the purchase flow. | [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/) |
| Neon | Free is permanent, but its published limits include 100 CU-hours, 0.5 GB storage, 5 GB egress, and scale-to-zero after five minutes. Launch is pay-as-you-go at $0.106/CU-hour plus $0.35/GB-month storage, with scheduled snapshots and 500 GB included public network transfer per project. | [Neon Pricing](https://neon.com/pricing) |
| Sentry | Developer is $0 for one user. Team is listed at $26/month billed annually with 50k errors, 5 GB logs, 5M spans, and one uptime monitor included. Additional usage is metered. | [Sentry Pricing](https://sentry.io/pricing/) |
| Pinata | Free is $0/month with 1 GB storage. Picnic is $20/month for 1 TB storage and a gateway/CDN. Fiesta is $100/month for 5 TB and three gateways/CDNs. | [Pinata Pricing](https://www.pinata.cloud/pricing) |

## Implications for Streama

The production database must remain compatible with the existing MySQL/TiDB schema; Neon is PostgreSQL and would require a deliberate database migration, so it is not a drop-in purchase recommendation for the current deployment. Cloudflare Registrar is suitable for domain and DNS management, but its nameserver delegation and Workers Containers entitlement do not replace a general Node runtime by themselves. Sentry is an optional but strongly recommended observability purchase after a stable permanent deployment URL exists. Pinata is provider-gated for Pet MemeCard and approved companion provenance storage; its paid tier is not required until verified workload, privacy, and content-rights demand exceed the free tier.

## App-store and payment-provider findings

| Provider | Official current finding | Source |
|---|---|---|
| Apple Developer Program | The membership is $99/year. It supports App Store distribution and TestFlight external testing; Apple’s Enterprise Program is $299/year and is for eligible organizations distributing internally rather than an ordinary consumer App Store launch. | [Apple Developer Program](https://developer.apple.com/programs/) |
| Google Play Console | Google’s setup sequence includes registration, Developer Distribution Agreement acceptance, registration fee, developer-account type, identity verification, and—for personal accounts—testing and device-verification requirements. The official help result lists a US$25 one-time registration fee; confirm during enrollment. | [Google Play Console setup](https://support.google.com/googleplay/android-developer/answer/6112435) |
| Stripe | Standard US domestic online card processing is listed at 2.9% + $0.30 per successful transaction with no setup or monthly fee; international cards add 1.5%, currency conversion adds 1%, and the listed dispute-received fee is $15. Stripe Connect is included with standard payments, while platforms that set their own payments pricing have a listed 0.25% starting fee. | [Stripe Pricing](https://stripe.com/pricing) |
| PayPal US | The current US merchant fees page lists 3.49% + $0.49 fixed fee for domestic PayPal Checkout, 2.99% + $0.49 for standard domestic credit/debit card payments, and a 1.5% additional percentage fee for international commercial transactions, subject to eligibility, product, market, and agreement terms. | [PayPal US Merchant Fees](https://www.paypal.com/us/business/paypal-business-fees) |

## Procurement implications

Apple and Google account enrollment are required only to distribute native iOS/Android builds through those storefronts; they are separate from web hosting. Stripe and PayPal accounts do not require a monthly subscription at the cited standard rates, but Streama must have a permanent HTTPS deployment and verified signed webhooks before enabling real payment fulfillment. Pet MemeCard marketplace settlement and seller payouts require a separate provider, tax, legal, and consumer-protection activation decision; the current implementation intentionally fails closed until those prerequisites exist.
