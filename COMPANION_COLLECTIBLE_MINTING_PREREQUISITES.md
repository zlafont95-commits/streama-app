# Streama Companion Collectible: Future Minting Prerequisites

**Status:** Collectible-readiness only. The current Streama release does not mint, list, price, sell, buy, transfer, or trade any blockchain asset.

## Current Foundation

Legend companions unlock at **level 20**, which is Streama’s highest current server-owned evolution milestone. A qualifying owner may explicitly approve a private, display-safe metadata snapshot. The snapshot includes only companion type, display name, level, evolution, affinity, and signature-skill information. It excludes listening history, chats, location, payments, account credentials, wallet addresses, and any other private user data.

Approval may be revoked at any time before any future minting feature is introduced. A snapshot fingerprint supports later integrity review; it is **not** a blockchain token identifier or evidence of financial value.

## Decisions Required Before a Minting Release

| Decision | Required owner choice | Why it must be decided first |
| --- | --- | --- |
| Blockchain network | Select the network and supported token standard | Determines wallet compatibility, transaction model, and how metadata is referenced. |
| Wallet experience | Choose supported wallets and a non-custodial connection approach | The user must connect and sign through a wallet they control; Streama must never create or retain a user’s wallet secret. |
| Metadata storage | Select durable, content-addressed metadata and asset hosting | A minted collectible needs an approved immutable metadata policy and recovery plan. |
| Marketplace policy | Select marketplace availability, listing rules, and creator-royalty policy | Marketplace terms, fees, geographic coverage, and fraud controls must be assessed before listing is enabled. |
| Legal and policy review | Approve terms, privacy disclosures, rights policy, regional eligibility, moderation, and user-support process | Digital-asset features require clear owner rights, prohibited-content rules, and consumer disclosures. |
| Safety controls | Approve age gates where required, scam reporting, fraud monitoring, rate limits, and human review escalation | The feature must protect users from impersonation, unauthorized listings, and abusive activity. |

## Future User Flow

Any future minting release should use the following explicit sequence. No step should happen automatically based only on companion level.

1. A Legend companion becomes collectible-ready through the existing server-owned progression system.
2. The owner reviews the metadata preview and grants a specific readiness approval.
3. Streama presents the chosen network, wallet connection, fees, marketplace policy, privacy disclosures, and final user-facing terms.
4. The owner connects a supported wallet and confirms a **separate final mint action** in that wallet.
5. Streama records the transaction result and makes marketplace tools available only when policy, moderation, and regional eligibility checks pass.

> **No value claim:** Companion progression, rarity, collectible readiness, and any future mint do not guarantee demand, price, resale value, liquidity, profit, or suitability for a user.

## Implementation Boundary

The next technical phase must be approved after the owner selects the network, wallet approach, metadata storage approach, and marketplace policy. At that point, Streama should add the selected provider integration, signed wallet verification, final mint confirmation, transaction-status handling, moderation controls, and end-to-end tests. Until then, the existing implementation remains deliberately private and off-chain.
