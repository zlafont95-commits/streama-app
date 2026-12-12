<!--
PROPRIETARY AND CONFIDENTIAL

Copyright © 2026 Zachary Lafontaine. All rights reserved.
This document is part of MusicStream (Streama) and may be used only for an
authorized Streama build, deployment, validation, or internal review workflow.
No copying, redistribution, sublicensing, resale, or derivative use is
permitted without prior written permission from Zachary Lafontaine.
Licensing inquiries: zlafont95@gmail.com
-->

# Two Pet NFT Paths — Both Unavailable

The owner selected two separate future products. They are not interchangeable, and neither is activated. `shared/petNft.ts` models distinct `snapshot_card` and `live_pet_ownership` kinds; both report transactions unavailable. There is no blockchain SDK, contract, wallet connection, mint, listing, or token-transfer implementation.

## Fixed pet snapshot NFT

This proposed product captures a fixed card of an eligible user-owned pet. Streama retains control of gameplay and progression. Selling or transferring a future snapshot card would not transfer control of the evolving pet or the member's account.

The existing repository defines Legend at level 20 as companion collectible readiness through `COMPANION_COLLECTIBLE_MIN_LEVEL` in `shared/companion.ts` and `COMPANION_COLLECTIBLE_MINTING_PREREQUISITES.md`. This is reused for snapshot-card readiness only. It does not authorize an NFT transaction or resolve token rights, final art, immutable metadata, copyright licensing, or commercial eligibility.

## Live-pet ownership NFT

This is a separate proposed token intended to transfer control of an evolving pet only after future verified ownership reconciliation. It would not transfer Streama account access, credentials, chats, payments, or unrelated account data. No live-pet minimum level is approved; its policy stays `null` rather than inheriting the snapshot-card threshold.

The following remain unresolved and must be approved before any control-transfer implementation: progression authority; resale and transfer reconciliation; duplicate-control prevention; ownership recovery and disputes; bans and moderation effects; pet death and permanence; and rights, recovery, and service continuity if Streama shuts down. The current implementation promises no outcome for any of these cases.

## What works now

The protected, legal-acceptance-gated readiness query derives the member's companion and real level from server-owned persisted records. Snapshot readiness is Locked, Eligible, or Preview ready/provider approval required. Private off-chain MemeCard creation rechecks ownership, the existing level milestone, and owner-consented collectible approval. No client-submitted pet ownership, level, arbitrary media URL, or wallet claim authorizes creation.

A Streama-saved MemeCard is an off-chain account-scoped record, not an NFT. It does not represent financial value, resale demand, earnings, blockchain ownership, or copyright. The UI separates both future token products and shows disabled wallet, mint, and list/transfer controls with reasons. Neither path transfers account access.

## Approval gates for both products

The owner must still choose and approve the network/token standard, wallet/signing approach, durable art and metadata storage, marketplace rules and royalties, legal/privacy/IP/rights terms, age and regional eligibility, moderation/fraud controls, provider onboarding, fees/payment handling, and transaction status/retry behavior. No chain, wallet, marketplace, contract, or provider has been selected by this branch.

Before any future wallet interaction, users must be able to inspect the exact art, metadata, and public fields. Public metadata may be difficult to remove; NFT ownership does not grant copyright. Connecting a wallet is not consent to mint, list, or transfer. Each future transaction needs separate approval showing a timestamped gas/platform-fee total and applicable rights, tax, refund, dispute, and custody terms. Status must come from the chain/provider; uncertain submissions require reconciliation before retry. Seed phrases and private keys must never be collected or retained.

No value, appreciation, earnings, or successful sale is promised. Existing provider, commercial, payment, multiplayer, and deployment gates remain unchanged.
