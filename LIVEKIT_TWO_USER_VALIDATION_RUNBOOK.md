# Streama Two-User LiveKit Validation Runbook

> **PROPRIETARY AND CONFIDENTIAL**  
> Copyright © 2026 Zachary Lafontaine. All rights reserved.

## Purpose

This runbook validates Streama’s private LiveKit call flow with two authenticated users on separate real devices or browser profiles. Do not paste LiveKit URLs, API keys, secrets, tokens, or invitee identifiers into screenshots, chat, or source control.

## Preconditions

| Requirement | Expected condition |
| --- | --- |
| LiveKit service | The Video Chat status shows **Secure call service ready**. |
| Two test accounts | Two distinct authenticated Streama accounts are available. |
| Devices | Use separate devices, or separate browser profiles with separate microphone and camera permissions. |
| Network | Both devices can reach the deployed Streama site and LiveKit Cloud over secure WebSocket connections. |
| Privacy | Test participants have agreed to the test call. Do not use unrelated accounts or publish a room link. |

## Validation sequence

| Step | Host account | Invitee account | Expected result |
| --- | --- | --- | --- |
| 1 | Create a private call and select only the consented invitee. | — | The invitee receives a persisted private invitation; no room token is exposed. The host must not see an “Unable to create call room” error. |
| 2 | Wait. | Accept the invitation. | Acceptance changes only invitation state; camera and microphone remain off. |
| 3 | Start the room. | Wait. | Both accepted participants see the active call state through private refresh. |
| 4 | Select **Join secure call**. | Select **Join secure call**. | Each browser requests its own media permission and receives a distinct short-lived token after acceptance and room activation. |
| 5 | Grant only the intended permissions. | Grant only the intended permissions. | Audio/video connect; no credentials or token values appear in the interface. |
| 6 | Mute/unmute and toggle camera using the LiveKit controls. | Repeat. | Media controls work independently for each participant. |
| 7 | Temporarily disconnect one device from the network, then restore it. | Remain connected. | The disconnected client reports a connection interruption and may rejoin only through the normal secure client flow; call records remain private. |
| 8 | End the room. | Observe. | The call changes to ended for participants; subsequent join-token requests are rejected. |

## Pass criteria

The test passes only if invite-only authorization, accepted-invitation checks, host-only room start/end controls, browser permission prompts, two-way audio/video, private call-state refresh, network recovery behavior, and post-end join rejection all behave as specified. Record only the date, browser/device classes, and pass/fail outcome in the release checklist.

## Failure handling

>If the service status is not ready, stop the test and verify that the deployment has `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` configured server-side. If a token request, permission prompt, connection, or end-call check fails, retain the error message and timestamp but never retain or share a token. Do not activate live customer calls until the failure is resolved and the two-user test passes.

> **Resolved room-creation regression:** A previously observed “Unable to create call room” error occurred after accepted-friend authorization because the router read the MySQL insert header from the wrong Drizzle result shape. The current build reads the first insert result before creating participant records. Retest step 1 on the latest preview or deployment; if the same error persists, record only the timestamp and the generic message, then verify that the latest server build is running. Do not expose call IDs, participant identifiers, or LiveKit credentials.
