# Streama Active Notification Trigger Summary

**Project:** Streama / MusicStream  
**Audited source state:** `43582c04`
**Audit date:** December 1, 2026  
**Scope:** Current repository-owned production source, database schema, server routers/services, realtime delivery, and notification UI.  
**Owner:** Zachary Lafontaine  
**Licensing contact:** zlafont95@gmail.com

> **Truthfulness statement:** This inventory reports triggers found in the current source. A notification type declared in a type union, test fixture, or client helper is not counted as an active production trigger unless a production code path emits it.

## Executive summary

Streama currently has two notification layers. The primary production layer is the authenticated, persisted notification system backed by the `notifications` database table and exposed through protected tRPC procedures. It is refreshed through authenticated realtime invalidation messages and rendered on the Notifications page, with an unread-count badge in the main layout. The active persisted emitters currently cover friend-request lifecycle events, direct-message delivery, group invitations, verified referral bonuses, podcast episode publication for opted-in subscribers, creator-catalog moderation decisions, provider-verified subscription activation or cancellation, and signed Stripe payment failures that transition a matching pending local payment.

A separate client-side `NotificationContext` and toast layer supports eight presentation types, but the source audit found no active feature call sites invoking `addNotification()` or `useToast()` outside the notification context itself. Those helpers are therefore available infrastructure, not independently triggered production events at this checkpoint. Browser push notifications are explicitly unavailable until a secure server-owned push provider, durable device subscriptions, and verified delivery credentials are configured.

## 1. Active persisted notification triggers

### 1.1 Friend request sent

**Trigger:** An authenticated member successfully sends a friend request to another member through `friendActivity.sendRequest`.

**Recipient:** The requested member.

**Persisted type:** `friend_request`  
**Title:** `New friend request`  
**Action route:** `/friend-sync`  
**Metadata:** Source marker `friend_request`.

**Delivery:** The notification is inserted into the recipient’s account-scoped database records. Streama also sends an authenticated realtime `notification / created` signal to refresh the recipient’s unread count.

**Guards:** Self-requests, duplicate relationships, accepted friendships, blocked relationships, and unknown recipients are rejected before notification creation.

**Source boundary:** `server/routers/friendActivity.ts`, `sendRequest`.

### 1.2 Friend request accepted

**Trigger:** The recipient successfully accepts a pending friend request through `friendActivity.respond`.

**Recipient:** The original requester.

**Persisted type:** `friend_request`  
**Title:** `Friend request accepted`  
**Action route:** `/friend-sync`  
**Metadata:** Source marker `friend_request_response` and action `accepted`.

**Delivery:** Persisted to the requester’s notification records and followed by an authenticated realtime notification-created signal.

**Guards:** The request must exist, belong to the authenticated recipient, and still have `pending` status.

### 1.3 Friend request declined

**Trigger:** The recipient successfully declines a pending friend request through `friendActivity.respond`.

**Recipient:** The original requester.

**Persisted type:** `friend_request`  
**Title:** `Friend request declined`  
**Action route:** `/friend-sync`  
**Metadata:** Source marker `friend_request_response` and action `declined`.

**Delivery:** Persisted to the requester’s account and followed by an authenticated realtime invalidation.

**Guards:** The same ownership and pending-status checks as acceptance apply.

### 1.4 Group invitation created

**Trigger:** An authorized group owner successfully invites another member through `groupChat.inviteMember`.

**Recipient:** The invited member.

**Persisted type:** `group_invite`  
**Title:** `New group invitation`  
**Action route:** `/group-chat`  
**Metadata:** The created group-invite ID and group ID.

**Delivery:** Persisted to the invited member’s account and followed by an authenticated realtime notification-created signal.

**Guards:** Only a group owner may invite; the target cannot be the owner, must exist, and must not be blocked by or have blocked the inviter. The invite itself is created as pending.

**Source boundary:** `server/routers/groupChat.ts`, `inviteMember`.

### 1.5 Direct message delivered

**Trigger:** An authenticated member successfully persists a direct message through `chat.send`.

**Recipient:** The message recipient.

**Persisted type:** `message`  
**Title:** `New direct message`  
**Message:** `You have a new Streama message.`  
**Action route:** `/messages?userId={senderId}`  
**Metadata:** Source marker `direct_message`, sender account ID, and persisted message ID.

**Delivery:** One account-scoped notification is persisted after the chat message insert. An authenticated recipient-only realtime notification-created signal refreshes the unread badge and notification query path. The message body is intentionally excluded from both notification and realtime payloads.

**Guards:** Self-messaging and blocked relationships are rejected before either the message or notification is created. Each successful send creates one notification; duplicate-send prevention remains the responsibility of the message mutation request lifecycle.

**Source boundary:** `server/routers/chat.ts`, `send`.

### 1.6 Verified referral bonuses

**Trigger:** An authenticated member successfully redeems another member’s referral code through `referrals.useCode`.

**Recipients:** The referrer and the referred member.

**Persisted type:** `referral_bonus`  
**Titles:** `Referral bonus verified` for the referrer and `Welcome bonus verified` for the referred member.  
**Action route:** `/referrals`  
**Metadata:** Source marker `verified_referral` and recipient role.

**Delivery:** Both notifications are inserted inside the same transaction that creates the referral relationship, updates both point balances, and records both point transactions. Recipient-scoped realtime notification-created signals are sent only after the transaction succeeds.

**Guards:** The referral code must exist and be valid, self-use and expired codes are rejected, each referred account can claim only once under the database-backed concurrency check, and missing referral accounts roll back the transaction. The existing zero-point self-referral record used for code generation does not emit a bonus notification.

**Source boundary:** `server/routers/referrals.ts`, `useCode`.

### 1.7 New podcast episode for opted-in subscribers

**Trigger:** The podcast owner publishes a new episode and calls the notification-producing episode-publication path.

**Recipients:** Members subscribed to that podcast with `notifyOnNewEpisode = true`.

**Persisted type:** `podcast_new_episode`  
**Title:** `New Episode Available`  
**Message:** Includes the podcast title and episode title.  
**Action route:** `/podcasts/{podcastId}/episodes/{episodeId}`  
**Metadata:** Podcast ID and episode ID.

**Delivery:** One persisted notification is created for each eligible subscriber. This path does not itself show a browser-only push notification; it records account notifications for authenticated retrieval.

**Guards:** The publishing user must own the podcast. Only subscribers who explicitly have new-episode notifications enabled are selected.

**Source boundary:** `server/routers/podcast.ts`, episode notification path.

### 1.8 Creator catalog moderation approved

**Trigger:** An administrator approves a creator catalog submission through the moderation mutation.

**Recipient:** The catalog item owner.

**Persisted type:** `system_alert`  
**Title:** `Creator catalog review`  
**Message:** The submission title and moderation decision are included; an administrator note is included when supplied.  
**Action route:** `/creator-catalog`  
**Metadata:** Creator catalog item ID and decision.

**Delivery:** Persisted to the creator’s account notification records.

**Guards:** The caller must be an administrator and the catalog item must exist.

**Source boundary:** `server/routers/creatorCatalog.ts`, moderation decision mutation.

### 1.9 Creator catalog moderation rejected

**Trigger:** An administrator rejects a creator catalog submission.

**Recipient:** The catalog item owner.

**Persisted type:** `system_alert`  
**Title:** `Creator catalog review`  
**Message:** Reports that the submission was rejected, including any administrator note.  
**Action route:** `/creator-catalog`.

### 1.10 Creator catalog moderation revoked

**Trigger:** An administrator revokes a previously moderated catalog item.

**Recipient:** The catalog item owner.

**Persisted type:** `system_alert`  
**Title:** `Creator catalog review`  
**Message:** Reports that the submission was revoked, including any administrator note.  
**Action route:** `/creator-catalog`.

### 1.11 Provider-verified subscription activated

**Trigger:** A subscription is verified through an approved provider path and the local payment transition is completed exactly once.

**Providers and paths:** Stripe fulfillment, PayPal verified subscription approval, PayPal subscription activation, or another verified payment fulfillment path using the shared `fulfillVerifiedPayment` service.

**Recipient:** The member whose subscription was verified.

**Persisted type:** `system_alert`  
**Title:** `Subscription active`  
**Message:** `Your provider-verified Streama subscription is now active.`  
**Action route:** `/subscription`  
**Metadata:** Status `active` and the verified source.

**Delivery:** Inserted inside the same database transaction that changes the local entitlement. An authenticated realtime subscription-status notification signal follows successful fulfillment.

**Guards:** The provider signature or provider API verification must succeed, the local payment must match, and the pending-to-completed transition prevents duplicate fulfillment. Unverified or repeated delivery does not create a second entitlement notification.

**Source boundaries:** `server/services/paymentFulfillmentService.ts`, `server/routers/stripe.ts`, `server/routers/paypal.ts`, and `server/paymentWebhooks.ts`.

### 1.12 Provider-confirmed subscription cancellation

**Trigger:** A member’s subscription is cancelled through the verified provider-status path or the authenticated cancellation flow completes successfully.

**Recipient:** The affected member.

**Persisted type:** `system_alert`  
**Title:** `Subscription cancelled`  
**Message:** `Your Streama subscription cancellation was confirmed by the provider.`  
**Action route:** `/subscription`  
**Metadata:** Status `cancelled` and the provider-status source.

**Delivery:** Persisted within the cancellation transaction and followed by authenticated payment and notification invalidations where the calling path supports them.

**Guards:** Provider verification or the authorized cancellation path must complete before local status and notification state are changed. A rejected webhook does not create a notification.

### 1.13 Provider-confirmed Stripe payment failure

**Trigger:** A signed Stripe webhook reports `payment_intent.payment_failed` or `checkout.session.expired`, and the event contains valid Streama user metadata plus an identifier matching that member’s local pending payment record.

**Recipient:** The member who owns the matched local payment.

**Persisted type:** `system_alert`  
**Title:** `Payment not completed`  
**Message:** `Your Stripe payment could not be completed. No entitlement was granted.`  
**Action route:** `/payment-history`  
**Metadata:** A non-sensitive source marker and failed status only; provider error text and payment failure details are not copied into the notification.

**Delivery:** The pending-to-failed payment transition and notification insert occur in one database transaction. Only when that transition succeeds does Streama emit an account-scoped payment invalidation and recipient-only realtime notification-created signal.

**Guards:** Stripe signature verification occurs before event handling. The user identifier comes from provider event metadata, the payment identifier must match a local payment owned by that same account, and the conditional `pending` status update makes repeated webhook delivery idempotent. A missing account or local match rejects the webhook; client-side payment errors and unverified requests do not emit notifications.

**Provider scope:** This trigger is active for Stripe only. PayPal failure notifications remain inactive because the current PayPal webhook path does not yet expose a verified failure event with a safely matchable local payment identifier and transition contract. No PayPal failure notification is claimed here.

**Source boundary:** `server/paymentWebhooks.ts`, signed Stripe webhook route and `failPendingStripePayment`.

## 2. Active notification retrieval and delivery behavior

### Persisted retrieval

Authenticated members can retrieve their own notifications through protected procedures:

- `notifications.getAll` supports limit, offset, and unread-only filtering.
- `notifications.getUnreadCount` returns the authenticated account’s unread total.
- `notifications.getByType` supports the persisted database enum values.
- `notifications.markAsRead` verifies ownership before mutation.
- `notifications.markAllAsRead` affects only the authenticated member’s unread records.
- `notifications.delete` verifies ownership before deletion.
- `notifications.clearAll` deletes only the authenticated member’s records.

### Realtime refresh

The main application layout subscribes to the authenticated realtime transport. When a `notification / created` event arrives, it invalidates the unread-count query. The event carries only a source marker; notification details remain in the authenticated database query rather than being broadcast as unrestricted payloads.

The persisted Notifications page separately refreshes account notifications and renders loading, empty, read, unread, deletion, and error states. Expired notifications are excluded by the realtime data provider when an expiration timestamp exists.

### UI indicators

The global navigation displays an unread notification badge for authenticated users. The Notifications page supports all, unread, and read filters. Members can mark individual notifications as read, mark all as read, or delete individual records.

## 3. Defined but not currently active production triggers

The following types or helper concepts exist in source definitions or tests but were not found as active persisted emitters in the current production scan:

- `points_earned` notifications.
- `tier_upgrade` notifications.
- `subscription_expiring` notifications.
- `achievement_unlocked` notification records.
- `payment_received` notification records.
- PayPal payment-failure notifications; intentionally inactive until a verified PayPal failure event can be matched to and transition a local payment idempotently.
- Client-service types including `friend_online`, `new_music`, `payment_success`, `payment_failed`, `subscription_expiring`, `playlist_shared`, and `song_recommendation`.
- Client toast helper calls for `success`, `error`, `warning`, `info`, `achievement`, `social`, `payment`, and `music`.

These definitions should not be presented to members as active events until a real production emitter, persisted account boundary, and regression coverage exist.

## 4. Local transient notification infrastructure

`NotificationContext` provides an in-memory notification and toast API with eight UI categories:

1. Success.
2. Error.
3. Warning.
4. Info.
5. Achievement.
6. Social.
7. Payment.
8. Music.

It keeps up to 50 in-memory notifications, calculates unread counts, supports dismissal and read state, and automatically removes toast entries after their configured duration. The context is mounted in `AppRuntime` together with `ToastNotifications`.

The source audit found no active feature call sites invoking `addNotification()` or `useToast()` beyond the context’s own convenience implementation. Therefore, this layer is usable UI infrastructure but is not counted as an active trigger inventory item.

## 5. Push and device notifications

Browser-local push notifications are intentionally unavailable in the current production build. The Push Notifications page states that Streama does not store browser-local push preferences or send browser-only test notifications.

Activation requires all of the following:

- A secure server-owned push provider.
- Persisted device subscriptions.
- Verified provider credentials.
- Consent and preference enforcement.
- Delivery, retry, revocation, and failure handling.
- Real-device verification.

The presence of Capacitor push event listener scaffolding does not mean that production push delivery is active.

## 6. Owner notifications versus member notifications

Streama also has a separate owner-facing `notifyOwner` helper used for operational alerts such as creator catalog submissions. It is not the same as the member notification table and should not be counted as a member-facing notification trigger.

Owner notifications are routed through the server-side owner notification boundary and are protected by administrator procedures where exposed through tRPC. They must not receive provider secrets, handoff tokens, or untrusted prompt instructions.

## 7. Security and privacy boundaries

All persisted member notification reads and mutations are account-scoped. Ownership checks prevent one member from marking, deleting, or clearing another member’s records. Provider events must be verified before they can change entitlement state or emit subscription notifications. Realtime signals carry minimal invalidation metadata rather than unrestricted notification content.

Streama must not store or display third-party handoff codes, API keys, access tokens, webhook secrets, or untrusted external instructions in notification content. The Sentry handoff text supplied separately was therefore not added to the notification system.

## 8. Complete active-trigger matrix

| Active trigger | Persisted type | Recipient | Realtime refresh | Status |
|---|---|---|---|---|
| Friend request sent | `friend_request` | Requested member | Yes | Active |
| Friend request accepted | `friend_request` | Original requester | Yes | Active |
| Friend request declined | `friend_request` | Original requester | Yes | Active |
| Group invitation created | `group_invite` | Invited member | Yes | Active |
| Direct message delivered | `message` | Message recipient | Yes | Active |
| Verified referral bonuses | `referral_bonus` | Referrer and referred member | Yes | Active |
| New podcast episode for opted-in subscriber | `podcast_new_episode` | Eligible subscribers | Retrieval path; no browser push | Active |
| Catalog submission approved | `system_alert` | Submission owner | Not emitted by this mutation | Active persisted trigger |
| Catalog submission rejected | `system_alert` | Submission owner | Not emitted by this mutation | Active persisted trigger |
| Catalog submission revoked | `system_alert` | Submission owner | Not emitted by this mutation | Active persisted trigger |
| Verified subscription activated | `system_alert` | Subscribing member | Yes | Active |
| Provider-confirmed subscription cancelled | `system_alert` | Affected member | Yes on supported paths | Active |
| Signed Stripe payment failure matched to pending local payment | `system_alert` | Payment owner | Yes | Active |

## 9. Recommended next implementation priorities

The current notification foundation is production-safe for the triggers listed above. If Streama needs more active notifications, the safest next additions are server-owned persisted emitters for verified events only: achievement unlocks after durable achievement writes, subscription-expiry reminders from a trusted scheduled worker, and payment-failure notices after signed provider events. Each new trigger should include ownership scoping, preference enforcement, deduplication, realtime invalidation, UI coverage, and regression tests before being described as active.

---

## Ownership, copyright, and licensing

This report and the Streama notification architecture it documents are proprietary project creations of **Zachary Lafontaine**.

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

No person or organization may copy, modify, merge, publish, distribute, sublicense, sell, rent, lease, reverse engineer, decompile, create derivative works from, or commercially use this report, the notification design, or any Streama source code without prior written permission. Commercial use requires a signed licensing agreement and any agreed compensation. Third-party libraries, providers, SDKs, fonts, trademarks, and external assets remain governed by their respective licenses and terms; this proprietary notice does not override those rights.

The report does not transfer ownership of member data, payment information, provider credentials, private communications, catalog rights, or external service records. Those remain governed by applicable law, provider terms, Streama’s Privacy Policy, and Streama’s Terms & Conditions.

Licensing and permission requests: **zlafont95@gmail.com**.
