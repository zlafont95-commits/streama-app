# Streama User-Blocking Interaction Audit

**Copyright © 2026 Zachary Lafontaine. All rights reserved.**

## Rule

A persisted `user_friendships` row with `status = blocked` and an accountable `blockedByUserId` prevents direct, recipient-targeted social contact in either direction. Blocks are visible and reversible only by the account that created them.

| Recipient-targeted interaction | Enforcement location | Behavior when blocked |
|---|---|---|
| Friend request | `friendActivity.sendRequest` | Rejects a relationship already marked `blocked` |
| Direct message and typing | `chat.send`, `chat.typing` | Rejects before persistence or realtime delivery |
| Direct conversation, message read, and user-scoped search | `chat.getConversation`, `chat.markAsRead`, `chat.search` | Rejects before returning or changing direct interaction data |
| Group invitation | `groupChat.inviteMember` | Rejects before a pending invite is recorded |
| Video-call invitation | `videoCall.create` | Rejects before room and participant invitations are created |
| Streaming-group membership invitation | `streaming.addMember` | Rejects before membership is added |
| Collaborative playlist invitation | `video.inviteCollaborator` | Rejects before collaboration access or activity is recorded |

## Deliberate Scope

Group message delivery, public-group self-join, and owner-managed resource administration do not identify a single direct recipient. They remain governed by their own persisted membership and ownership checks. A block never generates placeholder data, browser-local state, or a public blocking list.

The `directInteractionBlockingBoundary.test.ts` regression inventory guards every enforced recipient-targeted path above. The friendship and client tests separately guard blocker-only unblock behavior, self-only blocked-list visibility, and the lack of browser-local block state.
