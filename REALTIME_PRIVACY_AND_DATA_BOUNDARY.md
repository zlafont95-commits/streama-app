# Streama Realtime Privacy and Data Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It records the production boundary for Streama’s realtime feature routes.

## Persisted Personal Data

Realtime account notifications, unlocked achievements, and payment history now read the authenticated user’s persisted database records. Notification reads exclude expired records; achievement reads join a user’s unlock records to achievement metadata; payment history is scoped to the requesting account. No route returns fabricated notification, achievement, or payment rows.

## Public Presence and Leaderboards

Public leaderboards and presence lists are unavailable. Streama does not disclose account names, points, last sign-in information, or online state through its public realtime routes until it has a consented visibility policy, user-facing controls, and a safe public-profile projection. The realtime cache clear operation is restricted to administrators.

| Route class | Current behavior | Activation requirement |
|---|---|---|
| Account notifications | Persisted, non-expired records only | None beyond notification data production. |
| Account achievements | Persisted unlock records only | None beyond verified achievement-award writes. |
| Account payment history | Persisted account-owned payment records only | Provider verification remains required for writes. |
| Public leaderboard | Explicitly unavailable | Consented visibility and public-profile policy. |
| Public presence | Explicitly unavailable | User-controlled presence visibility policy. |
