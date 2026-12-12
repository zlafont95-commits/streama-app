# LiveKit Invalid-API-Key Signaling Diagnosis

**Status:** Source-side handling complete; provider credential verification remains an owner-managed launch gate.

**Copyright © 2026 Zachary Lafontaine. All rights reserved.** Streama is proprietary and confidential software. LiveKit SDKs and hosted services remain subject to LiveKit’s applicable terms and licenses.

## Observed failure

The browser can receive a short-lived Streama join token and still fail when the LiveKit client opens the signaling connection. Token creation is local cryptographic work. It does not prove that the configured `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` belong to the same LiveKit project or that the project is authorized and reachable.

An invalid-API-key or equivalent signaling rejection therefore points first to a server-side provider configuration mismatch, revoked or rotated credentials, a wrong LiveKit Cloud URL, an environment mismatch, or a deployment that has not received the current managed secrets. It is not safe to move any of those credentials into the browser to diagnose the problem.

## Streama source behavior

The server keeps all LiveKit credentials in `server/services/livekitService.ts`. It requires all three values, requires the server URL to use `wss://`, issues a short-lived room-scoped token only after the protected call router confirms an accepted participant and active room, and exposes only the token, server URL, and expiry to the client.

The owner-only external-service control plane has a read-only LiveKit authorization probe. The probe converts provider failures into a safe `unable-to-verify` result and does not return raw provider errors, credentials, account identifiers, or URLs to the browser. It performs a `listRooms` authorization check and does not create a room or participant.

The video client now fails closed when the LiveKit SDK reports a signaling error. It unmounts the failed room, clears the join request, avoids displaying the raw provider error, and shows:

> LiveKit could not establish a secure media connection. Verify the server-side LiveKit URL and credentials before retrying.

This prevents a failed room from remaining mounted and avoids leaking provider diagnostics into the end-user interface.

## Safe verification sequence

1. In the owner-controlled managed secret store, verify that `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` were copied from the same LiveKit Cloud project and environment. Do not paste them into chat, source files, tickets, or the client bundle.
2. Confirm that the URL is the LiveKit project’s secure WebSocket endpoint and begins with `wss://`. Do not use a dashboard URL, HTTP URL, REST URL, or endpoint from a different project.
3. Run Streama’s owner-only read-only external-service connection test. A `verified` result confirms only the provider authorization probe; it does not replace a real two-user call test.
4. Restart or redeploy the target environment if its managed secret values were rotated after the process started. Confirm the target process is using the intended environment, not a stale local or preview environment.
5. Perform the authorized two-user test: invite an accepted friend, accept the invitation, start the room, join from both accounts, grant camera/microphone permissions, verify media, reconnect once, and end the call.
6. If the owner-only probe fails, rotate or re-copy the matching LiveKit key pair in the provider console and managed secret store, then repeat the probe. Do not weaken authorization or expose credentials as a workaround.

## Release decision

The repository-owned client recovery behavior is complete and covered by regression tests. The invalid-key launch item remains open because source tests cannot prove that the owner’s current managed LiveKit credentials are valid for the selected LiveKit Cloud project. The feature must remain unavailable or visibly recoverable until the provider probe and authorized two-user validation pass in the permanent deployment.
