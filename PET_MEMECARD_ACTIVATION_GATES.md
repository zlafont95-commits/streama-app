# Pet MemeCard Activation Gates

> **Proprietary and confidential.** Copyright © 2026 **Zachary Lafontaine**. All rights reserved. The Pet MemeCard system, marketplace design, card data, visual assets, business methods, software, and documentation may not be copied, modified, distributed, deployed, or commercially used without prior written permission from Zachary Lafontaine. Licensing inquiries: **zlafont95@gmail.com**.

**Status:** The Pet MemeCard collection, card, caption, trade, print-request, grading-request, QR, holograph, and provenance foundations are merged into Streama. Marketplace settlement, seller payouts, physical fulfillment, grading, and external provenance verification are intentionally unavailable until the gates below are independently satisfied.

## Current production contract

Every Pet MemeCard route requires an authenticated account and the current server-side Streama Privacy Policy and Terms & Conditions acceptance record. Card, caption, trade, print, grading, QR, holograph, and provenance data are account-scoped persisted records. A member can request an action, but the server must not represent a payment, payout, print, grade, provider verification, external provenance proof, or sale as complete without a verified provider record.

| Capability | Repository state | Activation requirement |
|---|---|---|
| Card minting and personal collection | Persisted and account-scoped | Real-account validation after permanent deployment. |
| Captions and trade requests | Persisted and authorization-scoped | Written game/community rules, harassment reporting, and real multi-account validation. |
| Fixed-price, auction, and bid-request listings | Persisted listing intent only | A transaction design approved by counsel, verified payment/provider flow, tax handling, refund rules, and dispute procedures. |
| Seller payouts | Explicitly unavailable | Provider seller onboarding, identity verification where required, payout account consent, platform-fee policy, and verified settlement webhooks. |
| Payment collection | Explicitly unavailable for Pet MemeCards | Verified Stripe or PayPal checkout configuration, a permanent HTTPS callback URL, signed webhook verification, idempotent fulfillment, and real sandbox/live test evidence. |
| Print requests and physical cards | Request record only | Approved print partner, product catalog, shipping regions, address/privacy handling, production SLA, delivery tracking, refund policy, and order webhook validation. |
| Professional grading | Request record only | Contracted grading provider, authenticated submission flow, grading receipt/status webhook, and consumer-facing grading disclaimer. |
| IPFS/provenance | Provider-gated | Pinata/IPFS credential verification, authenticated write/read validation, immutable metadata policy, and a clear distinction between storage references and ownership/legal-rights proof. |
| QR and holograph features | Internal identifiers only | Secure signed/verifiable identifier design, anti-replay controls, physical production partner validation, and a fraud/reporting process. |

## Legal and compliance review required before activation

> These are implementation gates, not legal conclusions. A qualified attorney must review the final feature design and public legal documents for the jurisdictions in which Streama operates.

The owner must obtain written review for marketplace consumer disclosures, minors and age eligibility, intellectual-property rights to uploaded or generated material, prohibited content, seller representations, payment and payout terms, tax collection/reporting, cancellation and refund rights, chargebacks, fraud, privacy, retention, physical-goods shipping, loss/damage claims, grading claims, and dispute escalation. Any NFT, blockchain transfer, cash-equivalent, or speculative-value feature remains outside this implementation and requires separate legal, platform, custody, and consumer-protection review before consideration.

## Required provider evidence

| Provider area | Evidence required before code can change from unavailable to active |
|---|---|
| Stripe Connect | Approved platform account, configured connected-account onboarding, secure secrets, approved fee/payout policy, signed webhook endpoint, idempotency tests, refund/dispute handling, and a real end-to-end test. |
| PayPal seller flow | Approved merchant/partner flow appropriate to the settlement design, secure credentials, signed webhook endpoint, receipt/fulfillment verification, refund/dispute handling, and a real end-to-end test. |
| Pinata/IPFS | Verified provider account, non-public credential storage, authenticated upload/retrieval test, metadata integrity checks, and retention/deletion policy. |
| Print partner | Signed commercial arrangement, SKU/catalog mapping, address processor agreement, shipping/tax regions, status callbacks, and real sample-order evidence. |
| Grading partner | Signed arrangement, submission/return workflow, status verification, customer disclosures, and failure/rejection handling. |

## Release validation record

The complete Pet MemeCard and legal-acceptance merge passed the release gate on August 23, 2026 with **271 passing test files**, **1,710 passing tests**, and **2 intentional opt-in external provider skips**, with zero TypeScript errors and a successful production build. This validates the repository contract only; it does not activate any provider or declare a marketplace transaction, payout, print, grade, or provenance verification live.
