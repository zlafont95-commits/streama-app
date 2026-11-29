# Consent-First Companion Multiplayer Design

## Product Boundary

Companion multiplayer expands Streama’s social layer with friendly, non-monetary battles and cooperative breeding. It is designed as an **opt-in social feature**, not a background proximity tracker. A user must actively enable “Nearby companion activities,” choose a sharing range, and send or accept every invitation. No battle, breeding session, message, location share, or pet change occurs automatically.

## Proximity Privacy

Streama will never display or persist precise latitude/longitude, street addresses, or movement history for companion multiplayer. The client converts a user-approved device location into an opaque, coarse `proximityCell` before sending presence to the server. The server stores only that temporary cell identifier, a selected range preset, and an expiry time. Presence expires automatically after a short interval or immediately when the user disables nearby activities, signs out, or hides the app.

| Setting | Meaning | Server-visible information |
|---|---|---|
| Off | Default; no nearby discovery | Nothing |
| Same cell | Discover users in the same coarse area | Opaque cell ID only |
| Nearby community | Discover users in the same or approved neighboring coarse cells | Opaque cell ID and range preset only |
| Friends-only | Discover only mutually connected users who have also opted in | Opaque cell ID, range preset, and existing friendship relationship |

Nearby results will show a companion name, avatar, selected activity state, and relative label such as “in your nearby community.” They will never show a map pin, distance, direction, or exact location. Users can block another user, mute multiplayer notifications, or revoke nearby visibility at any time.

## Friendly Battles

Battles are invitation-only, turn-limited, and have no cash, wager, or paid-entry mechanic. A battle proposes a lightweight companion challenge using unlocked skills and current evolution stages. Both users must accept before the session starts. The server resolves outcomes from bounded companion stats and an auditable seed; the client never supplies results. Participants can decline, leave before start, or report/block the other participant. Rewards are cosmetic progress and approved companion experience only.

## Up-to-Three-Parent Breeding

A breeding session accepts **two or three distinct users**. The initiating user selects one of their owned companion records, chooses a compatible session type, and sends individual invitations. The session proceeds only after every listed participant accepts, remains opted in, and passes ownership checks. A participant may withdraw at any point before completion.

The system creates a `companion_lineage` record that references the parent companion records and a `companion_offspring` record for each participant. Each offspring receives a deterministic lineage signature, non-identifying cosmetic traits, and a hybrid skill bundle derived from the distinct parent skill tracks. The server limits each parent to one active breeding session, deduplicates participation, and records a session audit trail. No genetic, biometric, or real-world family information is collected.

| Parent skill combination | Offspring hybrid skill concept |
|---|---|
| Discovery Sense + Queue Flow | **Trailweaver** — discovery-to-queue suggestions |
| Party Pulse + Social Harmony | **Gatherglow** — low-pressure community session prompts |
| Echo Memory + Discovery Sense | **Resonance Map** — private listening reflections that guide future discovery |
| Three distinct skills | **Chorus Core** — one parent skill becomes primary and two become limited supporting abilities |

## Data and Safety Controls

The implementation will use server-owned presence, invitation, session, lineage, and offspring records. Every mutation is authenticated, rate-limited, ownership-checked, and idempotent. Real-time messages use the existing authorized user-scoped WebSocket bridge; public channels are never used for invite or lineage data. Direct messages, payment data, listening content, and raw location data are excluded from all session metadata and AI prompts.

The first release will create offspring in a companion collection, allowing users to retain their original companion and later choose an eligible offspring as active. Breeding and battle prompts are hidden from checkout, subscription, OAuth, and other sensitive routes.
