# Streama Account Route Production Boundary

Copyright © 2026 Zachary Lafontaine. All rights reserved.

This document is proprietary and confidential. It records the production boundary for Streama account and user-management routes.

## Presence and Contact Privacy

The account route no longer returns other members’ names, status, or activity times. The active-member, video-chat, and video-invite interfaces all state that contact selection is unavailable until Streama provides a privacy-reviewed, consented contact and visibility model. Existing invitations remain visible to their sender or recipient, but new invite creation is disabled without a privacy-safe recipient selector.

## Points and Administration

Video-invite points spending now records a negative points-transaction amount alongside the server-owned balance deduction. The account router does not create payment records. Card-based video-invite checkout remains disabled until a verified payment-provider flow exists. Video-invite pricing management requires the administrator procedure rather than a user-route role check.

| Boundary | Current behavior |
|---|---|
| Public or member presence | Unavailable pending user-controlled visibility. |
| Video chat / invite member selector | Unavailable pending consented contacts. |
| Points invite spend ledger | Negative transaction amount recorded for a spend. |
| Card invite checkout | Explicitly unavailable pending verified provider checkout. |
| Invite pricing changes | Administrator-only procedure. |
