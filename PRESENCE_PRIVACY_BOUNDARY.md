# Streama Member Presence Privacy Boundary

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Product Contract

Member presence is **opt-in**. An account begins with presence visibility set to `hidden`; Streama does not record a presence heartbeat or show an online status until the account explicitly selects `friends` visibility.

| Concern | Production boundary |
| --- | --- |
| Visibility | Only accepted friends of an opted-in account may receive a presence record. Public directories, followers, pending requests, blocked accounts, and non-mutual connections receive no presence data. |
| Recorded data | The server records only a signed-in account identifier and the latest event-driven heartbeat timestamp. It does not record page names, media, location, device identifiers, or activity history. |
| Online determination | The Active Users view may label an approved contact as online only when their explicit friends-only visibility is enabled and their server-recorded heartbeat is within a short freshness window. It must not manufacture status rows. |
| Event delivery | Presence heartbeats are triggered by authenticated foreground events such as application mount or visibility regain. They must not use `setInterval`, in-process schedulers, browser background jobs, or platform cron. |
| Withdrawal | Switching back to `hidden` clears the recorded heartbeat immediately and removes the account from approved-contact presence results. |
| Blocking | Either direction of a persisted block excludes the relationship from presence results. |

## Deliberate Exclusions

This feature does not establish a public activity directory, cross-device presence synchronization, precise last-seen timestamps, background tracking, or a claim that the displayed list is exhaustive. Real-device and multi-account validation remain required before launch.
