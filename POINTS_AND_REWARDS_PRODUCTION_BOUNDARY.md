# Streama Points and Rewards Production Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It defines the production boundary for Streama points, rewards, redemptions, and transfers.

## Read-Only Account Reporting

Users can view their persisted points balance, transaction history, account rank, redemption history, and unlocked achievements. All reads are scoped to the authenticated account and use bounded pagination where applicable. Public points leaderboards are unavailable until Streama has consented visibility controls and safe public-profile projections.

## Disabled Reward Writes

Browser-triggered points earning, transfers, reward redemptions, achievement unlocks, challenge progress, challenge completion, tier bonuses, and referral bonuses are disabled. These functions previously accepted client-controlled reward values, client-selected redemption costs, or completion assertions that could not be independently verified. Tier benefits, redemption catalogs, challenges, and points expiration are also unavailable until each has persisted definitions, server-side verification, and enforceable fulfillment or policy logic.

| Capability | Current state | Required activation prerequisite |
|---|---|---|
| Points transfer | Unavailable | Verified recipient consent, anti-fraud controls, and atomic ledger policy. |
| Points redemption | Unavailable | Persisted reward catalog and server-enforced fulfillment. |
| Achievement reward | Unavailable through browser route | Verified event pipeline and idempotent server award process. |
| Challenges and referrals | Unavailable | Persisted definitions plus verified completion criteria. |
| Tier benefits | Unavailable | Server-enforced benefit fulfillment. |
| Public leaderboard | Unavailable | Consented visibility and safe profile projection. |
