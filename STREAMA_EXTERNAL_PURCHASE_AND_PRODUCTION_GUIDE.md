# Streama External Purchase and Production Deployment Guide

> **Planning notice.** This guide is based on provider-published prices and Streama’s verified technical state as of **August 27, 2026**. It is not financial, tax, legal, insurance, or investment advice. Provider pricing, availability, regional eligibility, platform policies, and checkout totals can change; confirm them directly with the provider before purchase. A qualified attorney and accountant should review the commercial marketplace, payout, rights, tax, privacy, and consumer-protection decisions before launch.

| Document control | Record |
|---|---|
| Owner | Zachary Lafontaine |
| Launch contact | [zlafont95@gmail.com](mailto:zlafont95@gmail.com) |
| Copyright | © 2026 Zachary Lafontaine. All rights reserved. |
| Permitted use | Confidential Streama launch-planning use by the owner and expressly authorized professional advisers only. It does not grant a licence to Streama source code, trademarks, catalogue rights, payment credentials, provider accounts, or user data. |

## Executive decision

Streama is **repository-ready but not yet commercially live**. The immediate blocker is a permanent HTTPS host: the Railway project has reached its 100-service capacity limit, while the connected Cloudflare account lacks Containers access and its intended domain remains pending. The best value is therefore **not a universal lowest-priced vendor**; it is the smallest qualified combination that matches the chosen deployment path, has a working permanent domain, and supports verified callbacks, backups, and monitoring.

For the existing Node/Express, WebSocket, tRPC, OAuth, payment-webhook, database, and LiveKit design, the recommended launch order is: obtain permanent hosting, activate a custom domain and HTTPS, configure backups and monitoring, register OAuth/payment callbacks, complete the verified two-user LiveKit test, and then enroll in app stores only when the native build, privacy disclosures, and storefront policies are ready. The existing WD My Cloud Home appliance should **not** be purchased or used as the application server; it can only be considered as a secondary encrypted backup destination after a complete restore test succeeds.

## What to purchase or activate first

| Priority | Service or account | Why Streama needs it | Recommended qualified path | Published cost reference | Buy or activate here |
|---|---|---|---|---|---|
| 1 | **Permanent Node/Express hosting** | Required for the public app, tRPC, WebSockets, OAuth return route, signed payment webhooks, and stable health checks. | **First choice:** resolve the existing Railway project capacity only if an authorized owner can identify safe unused services or choose an appropriate plan. **Alternative:** use a managed Linux VM such as Hetzner Cloud only if the owner accepts OS, reverse-proxy, backup, and incident responsibility. | Railway Hobby: $5/month with $5 usage credit; Pro: $20/month with $20 usage credit; infrastructure usage is additional. Hetzner advertises hourly-billed instances with a monthly cap, but its exact SKU price depends on region and selected resources. [1] [2] | [Railway](https://railway.com/pricing) or [Hetzner Cloud](https://www.hetzner.com/cloud/cost-optimized/) |
| 2 | **Custom domain, DNS, and HTTPS** | Required for a stable user URL and provider callbacks. | Use **Cloudflare Registrar** if the desired TLD is available and its at-cost renewal model suits the owner. Activate DNSSEC and account MFA. | At-cost registry and ICANN charges; exact price is shown for the chosen TLD in checkout. [3] | [Cloudflare Domains](https://domains.cloudflare.com/) |
| 3 | **Production database and backups** | Streama requires its existing MySQL/TiDB-compatible database and recoverable backups. | Keep a managed MySQL/TiDB-compatible production database or an owner-managed MySQL service. Do **not** buy Neon as a quick fix; Neon is PostgreSQL, so it is not compatible without an intentional database migration. | Provider and backup pricing depend on the compatible database selected. Neon’s pricing is included only as a non-drop-in comparison. [4] | Choose only a MySQL/TiDB-compatible provider after confirming the migration-free connection plan. |
| 4 | **LiveKit capacity** | The private call feature now has verified server credentials; it needs real two-user validation and sufficient usage capacity. | Begin testing on the existing verified configuration. Upgrade only when real usage requires it; do not self-host media infrastructure simply to avoid the entry plan without a separate operations plan. | Build: $0/month; Ship: from $50/month; Scale: from $500/month, plus potential usage. [5] | [LiveKit Cloud](https://livekit.io/pricing) |
| 5 | **Monitoring and alerting** | Needed to catch production API, payment, LiveKit, and browser errors after go-live. | Start with Sentry Developer for a solo owner; move to Team only when multiple users, integrations, or higher included quotas are needed. | Developer: $0/month for one user; Team: $26/month when billed annually, with included event/log/trace allowances. [6] | [Sentry](https://sentry.io/pricing/) |
| 6 | **Apple Developer Program** | Required only to distribute the Capacitor iOS build via TestFlight and the App Store. | Enroll as an individual or organization appropriate to the business; avoid the Enterprise Program unless distribution is genuinely internal to employees. | $99/year; the Enterprise Program is $299/year and is for eligible internal distribution. [7] | [Apple Developer Program](https://developer.apple.com/programs/) |
| 7 | **Google Play Console** | Required only to distribute the Android build on Google Play. | Enroll with the owner-controlled business identity and complete the required identity, testing, and device steps. | The official setup guidance lists a US$25 one-time registration fee; confirm at enrollment. [8] | [Google Play Console](https://play.google.com/console/signup) |

## Services to activate—but not necessarily prepay

| Capability | Current Streama state | What must happen before activation | Cost reference and purchase path |
|---|---|---|---|
| **PayPal subscriptions** | Four live plans exist; the permanent webhook URL is missing. | Obtain the permanent HTTPS URL, register the signed webhook, set `PAYPAL_WEBHOOK_ID` securely, and complete an end-to-end live customer test. | PayPal’s US merchant pricing is transaction-based; its public rate page lists domestic PayPal Checkout at 3.49% + $0.49 and standard domestic cards at 2.99% + $0.49, subject to product, market, and terms. [9] [PayPal Business](https://www.paypal.com/us/business) |
| **Stripe payments** | Existing integration is paused pending owner activation. | Claim/connect the intended Stripe account, configure its verified signed webhook after hosting is live, and complete a real test transaction/refund path. | Standard US domestic online cards: 2.9% + $0.30; Stripe Connect is listed as included with standard payments but marketplace-specific fees and eligibility still apply. [10] [Stripe Dashboard](https://dashboard.stripe.com/register) |
| **Pet MemeCard provenance/IPFS** | Routes and fail-closed boundaries exist; no provider claim is implied. | Verify the storage account, conduct authenticated upload/retrieval checks, establish metadata/retention policy, and complete legal rights review. | Pinata Free: $0/month with 1 GB; Picnic: $20/month with 1 TB; upgrade only after verified demand and policy approval. [11] [Pinata](https://app.pinata.cloud/) |
| **Commercial music catalogue** | Not active until licensing terms and provider data are in place. | Obtain written commercial catalogue rights, territory and reporting terms, authorized ingestion/API credentials, and validate playback/provider reporting. | Quote-based commercial agreement; do not buy “royalty-free” substitutes as a replacement for catalogue rights. |
| **Pet MemeCard payouts, print, grading, and marketplace settlement** | Deliberately unavailable. | Complete counsel review; choose approved providers; implement signed webhook fulfillment, payout onboarding, taxes, refunds, disputes, shipping, and consumer disclosures. | Quote-based and provider-specific; see `PET_MEMECARD_ACTIVATION_GATES.md`. |

## Practical scenarios—not quotes

The following sums are simple arithmetic from fixed, published account fees only. They exclude domain cost, hosting usage, database, tax, payment processing, LiveKit usage, provider overages, legal review, content licensing, staffing, and chargebacks. They are planning checkpoints, **not budgets or commitments**.

| Scenario | Fixed account fees reflected | Simple first-year arithmetic | Interpretation |
|---|---|---:|---|
| Existing Railway path plus both app stores | 12 × Railway Hobby $5/month + Apple $99/year + Google Play $25 one-time | **$184** before domain and usage | This is the lowest published fixed-fee reference, but it is **not currently deployable** until Railway’s 100-service capacity issue is resolved. |
| Railway Pro reference plus both app stores | 12 × Railway Pro $20/month + Apple $99/year + Google Play $25 one-time | **$364** before domain and usage | Pro may be relevant, but verify whether it resolves the specific project service-count limit before purchase. |
| LiveKit Ship reference plus both app stores | 12 × LiveKit Ship $50/month + Apple $99/year + Google Play $25 one-time | **$724** before hosting, domain, and usage | This reflects real-time service capacity only; a host remains required. |
| Cloudflare Containers reference plus LiveKit Ship and both app stores | 12 × Workers Paid $5/month + 12 × LiveKit Ship $50/month + Apple $99/year + Google Play $25 one-time | **$784** before domain, Container overages, and database | This path needs active Containers entitlement and an active Cloudflare zone; it is not a direct zero-change replacement for the current server. |

## Recommended purchase order

1. **Choose the production host.** Do not purchase duplicate hosting. Resolve Railway capacity if possible; otherwise select a managed VM only if the owner will operate it, or activate Cloudflare Containers only after its account/domain prerequisites are complete.
2. **Register or transfer the production domain.** Point DNS only after the host is ready. Turn on MFA, DNSSEC where available, and registry-lock protections appropriate to the domain’s importance.
3. **Lock down production operations.** Confirm the existing MySQL/TiDB-compatible database, encrypted backups, restore test, alerting, uptime checks, and log access before opening the service to customers.
4. **Configure providers against the permanent URL.** Update the OAuth return route and register PayPal and Stripe signed webhooks. Store secrets only through the production secret manager; never in source files, a flattened code export, or chat.
5. **Complete real-user verification.** Re-run LiveKit invitation, acceptance, joining, reconnect, mic/camera permission, and call-end tests on two real accounts and devices. Then perform a controlled payment/subscription test and refund/cancellation verification.
6. **Complete commercial and legal gates.** Obtain catalogue licensing, review the Privacy Policy and Terms & Conditions with counsel, and leave Pet MemeCard settlement/payout/print/grading disabled until their documented gates are met.
7. **Enroll in mobile stores only when the native builds are ready.** Use TestFlight and Google Play test tracks before public distribution, complete privacy/data-safety declarations truthfully, and do not declare unavailable third-party services as live.

## What not to buy or expose now

Do not purchase blockchain/NFT, crypto custody, speculative resale, or cash-equivalent features for Pet MemeCards. Those remain outside the current activation scope and require separate legal, platform, custody, and consumer-protection review. Do not use the WD My Cloud Home appliance as Streama’s public app server, database, or webhook endpoint. Do not buy database services incompatible with the current MySQL/TiDB architecture without planning and testing a migration. Do not purchase a print, grading, or catalogue provider based solely on a plan price; those need contractual rights, policy, and webhook/fulfillment fit.

## Intellectual-property and provider-use boundary

This guide is a proprietary Streama planning document, **© 2026 Zachary Lafontaine. All rights reserved.** It may be shared privately with prospective vendors, counsel, accountants, or deployment advisers only to evaluate Streama’s launch requirements. It must not be construed as a licence to copy, distribute, reverse engineer, resell, modify, or deploy Streama software, brand assets, commercial catalogue content, user data, payment credentials, or provider configuration. All third-party products, names, logos, prices, and terms remain the property of their respective providers and are governed by their own agreements.

## Owner checklist before any purchase

| Decision | Confirm before committing |
|---|---|
| Hosting | The provider can run the current Node/Express architecture, supports the needed public HTTPS route, and has capacity in the owner’s account/project. |
| Domain | Ownership account has MFA and recovery controls; the chosen domain is the final permanent callback domain. |
| Database | Compatible engine, backup retention, restore procedure, access policy, and expected regional latency are acceptable. |
| Payments | Legal entity, bank/payout route, webhook endpoint, receipt/refund workflow, tax responsibilities, and dispute handling are ready. |
| LiveKit | Expected concurrent call usage and data-transfer budget are understood; a documented two-user test has passed against the permanent deployment. |
| App stores | Developer identity, legal business name, support contact, privacy disclosures, age rating, policy declarations, and test builds are ready. |

## References

[1] [Railway Pricing](https://railway.com/pricing)

[2] [Hetzner Cost-Optimized Cloud](https://www.hetzner.com/cloud/cost-optimized/)

[3] [Cloudflare Registrar](https://www.cloudflare.com/products/registrar/)

[4] [Neon Pricing](https://neon.com/pricing)

[5] [LiveKit Pricing](https://livekit.io/pricing)

[6] [Sentry Pricing](https://sentry.io/pricing/)

[7] [Apple Developer Program](https://developer.apple.com/programs/)

[8] [Google Play Console: Get Started](https://support.google.com/googleplay/android-developer/answer/6112435)

[9] [PayPal US Merchant Fees](https://www.paypal.com/us/business/paypal-business-fees)

[10] [Stripe Pricing](https://stripe.com/pricing)

[11] [Pinata Pricing](https://www.pinata.cloud/pricing)
