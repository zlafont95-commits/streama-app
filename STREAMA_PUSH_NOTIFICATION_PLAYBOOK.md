# Streama Push Notification Playbook

> **Copyright © 2026 Zachary Lafontaine. All rights reserved.** This proprietary notification playbook is prepared exclusively for Streama (MusicStream). It must be used only with an active consent flow and verified production URL.

## Consent and Eligibility Standard

Streama should request browser notification permission only after the user has completed a meaningful action, such as joining a watch party, saving a playlist, enabling activity updates, or explicitly choosing notification preferences. A `streama_visitor` identifier may support recognized-visitor handling, but it is not a substitute for consent. The identifier, its purpose, storage period, and opt-out path must be disclosed through the production privacy experience. [1]

> **Do not send marketing notifications to users who have not explicitly granted browser permission.** Respect browser permission status, notification preferences, quiet hours, unsubscribes, regional requirements, and an immediate stop condition after a user revokes permission.

| Rule | Launch setting |
|---|---|
| Permission prompt timing | After a value-bearing in-app action; never on first page view. |
| Marketing frequency | No more than one marketing push every 7 days. |
| Trigger suppression | Suppress after a relevant action, recent click, recent sign-up, or opted-out preference. |
| Quiet hours | Respect the user’s configured quiet hours and local-time preference. |
| Measurement | Track send, delivery where available, click, destination visit, and opt-out; do not infer sensitive interests. |
| Destination | Use only a verified, production Streama URL and deployment-safe local icons. |

## Launch Notification Creative

### 1. Welcome-Back Discovery

| Field | Copy |
|---|---|
| Audience | Opted-in visitors who have previously explored Streama but have not yet started a shared experience. |
| Title | Streama — Stream Together |
| Body | Music, videos, podcasts, watch parties, and real-time chat — all in one app. Explore Streama. |
| Deep link | `/discover` |
| Primary action | Explore Streama |
| Frequency | Once every 7 days maximum |

### 2. Shared Queue Prompt

| Field | Copy |
|---|---|
| Audience | Opted-in users who created or saved a playlist and have not recently joined a queue. |
| Title | Turn your playlist into a shared queue |
| Body | Invite your friends, add tracks together, and make the next stream a group moment. |
| Deep link | `/playlists` |
| Primary action | Build a Shared Queue |
| Frequency | Once every 14 days maximum |

### 3. Watch-Party Prompt

| Field | Copy |
|---|---|
| Audience | Opted-in users who have visited streaming or social features but have not recently started a party. |
| Title | Ready for a shared stream? |
| Body | Start a watch party, bring in your friends, and chat as you watch together on Streama. |
| Deep link | `/watch-party` |
| Primary action | Start a Watch Party |
| Frequency | Once every 7 days maximum |

### 4. Referral and Rewards Prompt

| Field | Copy |
|---|---|
| Audience | Opted-in active users who have eligible referral or rewards experiences available. |
| Title | Invite your crew to Streama |
| Body | Share the experience with friends and explore Streama’s points, achievements, and referral features. |
| Deep link | `/referrals` |
| Primary action | Invite Friends |
| Frequency | Once every 14 days maximum |

## Production Payload Template

The implementation must use a verified production domain. Do not ship `YOUR-VERIFIED-DOMAIN` as a literal value, and do not use external or nonexistent image links. Streama’s Browser Push API payload shape is documented in the marketing reference. [1]

```json
{
  "title": "Streama — Stream Together",
  "body": "Music, videos, podcasts, watch parties, and real-time chat — all in one app. Explore Streama.",
  "icon": "/api/static/streama-pwa/icon-192.png",
  "badge": "/api/static/streama-pwa/icon-96.png",
  "data": {
    "url": "https://YOUR-VERIFIED-DOMAIN/discover",
    "campaign": "launch_welcome_back"
  },
  "actions": [
    { "action": "explore", "title": "Explore Streama" },
    { "action": "close", "title": "Not now" }
  ]
}
```

## Activation Decision Tree

| Check | If yes | If no |
|---|---|---|
| Is the public Streama domain live and verified? | Continue to consent check. | Do not activate sends. |
| Has the user granted browser notification permission? | Continue to preferences check. | Show no push; use on-site messaging only if appropriate. |
| Has the user opted out, entered quiet hours, or reached the cap? | Suppress the send. | Continue to relevance check. |
| Does the user match a documented, non-sensitive trigger? | Send the single relevant template. | Do not send a generic message. |
| Has the user acted on the target experience recently? | Suppress or move to the next relevant lifecycle moment. | Send only if all other rules pass. |

## Pre-Launch and Post-Launch Use

Before deployment is stable, use this playbook for internal QA and consent-flow review only. Do not send public push notifications until the launch URL, service worker, notification preferences, analytics, and support path are verified. For product notifications such as party invitations or direct messages, prioritize user-initiated actions and the existing notification preference system over marketing campaigns. [2]

## References

[1]: marketing_api.md “Streama Marketing API Reference” (internal implementation and privacy reference).
[2]: app_overview.md “Streama App Overview (Marketing Source of Truth)” and app_features.md “MusicStream – Complete Feature Documentation” (internal product references).
