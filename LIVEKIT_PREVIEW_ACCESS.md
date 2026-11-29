# LiveKit Preview Access Note

> **Verified:** August 22, 2026. This note records the current development-preview access path for the required authorized two-person LiveKit validation.

The current preview route for the Streama Video Chat feature is:

`https://3000-i205xremy8r31dz8ifafs-b1d7b61c.us4.manus.computer/video-chat`

The route loads the Streama shell and then redirects unauthenticated visitors to the Streama sign-in page. Both test participants must authenticate with separate Streama accounts before the private invitation, accepted-friend, camera/microphone, join, reconnect, and end-call checks in `LIVEKIT_TWO_USER_VALIDATION_RUNBOOK.md` can be performed.

This preview address is temporary and should not be presented as the permanent public production URL. The permanent domain remains gated on Railway project access, capacity remediation, and deployment completion.

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**
