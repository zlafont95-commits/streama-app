# Streama Real-Device Release Checklist

Copyright (c) 2026 Zachary Lafontaine. All rights reserved.

Use this checklist only against the deployed Streama URL after the managed deployment blockers are resolved. Mark an item complete only after observing the stated result on real devices or real authorized accounts.

| Area | Required real-world check | Pass condition |
| --- | --- | --- |
| Sign-in and navigation | Sign in through the deployed URL, open Music, Videos, Playlists, Companion, and Account, then sign out and sign in again. | Authenticated routes load, logout clears the session, and persisted account preferences remain correct after a new session. |
| PWA installation | On a supported mobile browser, use **Add to Home Screen** or the browser install prompt. Reopen the installed app. | The installed app opens at Streama, uses the expected icon/name, and authenticated navigation works. |
| PWA update and offline behavior | Open the deployed app, then temporarily enable airplane mode after a previously loaded page. Restore connectivity and reload once. | Previously cached shell content behaves predictably offline; the app recovers normally after connectivity returns. Do not treat unavailable live catalog data as an offline defect. |
| LiveKit call | Use two separate authorized accounts and two real devices or browsers. Start a video call, grant microphone/camera permissions, exchange audio/video, then leave the call. | Both parties can join the intended room, consent is respected, media flows in both directions, and ending the call removes media access. |
| Stripe payment | In the configured Stripe environment, complete one controlled checkout with a test or approved production account and return to Streama. | The provider return state is verified server-side and the entitlement/payment history reflects the provider result. |
| PayPal payment | After `PAYPAL_WEBHOOK_ID` is configured, complete one controlled checkout in the selected PayPal environment. | The signed webhook is accepted, the provider transaction is verified server-side, and the related purchase/subscription state updates once. |
| Creator catalog | Use a creator account to submit owned media with rights attestation; use an administrator account to approve it; then request playback as an authorized listener. | Pending content remains private, only approved content is published, and playback URLs are issued only for approved media. |

## Record Results

For each check, record the date, device/browser, tested account roles, result, and any error message. Do not include passwords, access tokens, payment card data, or media files in the record.

## Current External Gates

1. The managed deployment layer must stop injecting an empty `VITE_FRONTEND_FORGE_API_KEY` value.
2. The Railway project service-limit issue must be resolved before a new managed service can be created.
3. The PayPal webhook must be registered and its `PAYPAL_WEBHOOK_ID` configured before the PayPal verification check can be run.
