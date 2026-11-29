# Streama Companion Architecture

## Product Model

Every Streama account may choose one companion during onboarding. The companion is a persistent social presence that can roam the application, respond to user-approved interactions, and develop skills through authentic listening, discovery, queue, watch-party, and community activity. Users may name, customize, and later change their companion from settings; the app does not infer a choice or create a companion without an explicit selection.

The initial companion roster is deliberately focused so that each character has a distinct product purpose rather than cosmetic duplication.

| Companion | Signature role | Primary Streama skill | Growth source | Example user-approved assistance |
|---|---|---|---|---|
| Lumina | Discovery guide | **Discovery Sense** | Discovering, liking, and saving music | Suggest a listening trail from the user’s recent tastes. |
| Rhythmix | Queue coach | **Queue Flow** | Creating, reordering, and collaborating on queues | Recommend a smooth next-track transition. |
| SonicWing | Session host | **Party Pulse** | Joining watch parties and streaming groups | Surface an optional icebreaker or session moment. |
| Harmonia | Community ally | **Social Harmony** | Messaging, group participation, and respectful collaboration | Suggest a friendly group follow-up or activity recap. |
| Echoform | Listening reflection | **Echo Memory** | Listening history and saved moments | Offer a private weekly listening reflection. |

## Data Model

The companion uses three server-owned tables. `user_companions` stores the selected pet and durable state. `companion_skill_progress` stores one record per unlockable skill so skills can evolve independently. `companion_interactions` is an append-only event ledger used for progression, auditability, and contextual activity summaries. Client code never awards experience directly; it requests an authorized server mutation that validates the interaction type and applies bounded progression.

| Table | Purpose | Key constraints |
|---|---|---|
| `user_companions` | One active companion and its baseline state per user | Unique `userId`; explicit companion type; bounded level and experience are enforced in service logic. |
| `companion_skill_progress` | Individual skill level, experience, and unlock state | Unique companion/skill pair; skills are whitelisted. |
| `companion_interactions` | Immutable, non-sensitive progress and activity evidence | Server records only recognized interactions; metadata excludes credentials, direct messages, and payment data. |

## Onboarding and Navigation

After authentication, Streama checks whether the user has a `user_companions` record. If none exists, it shows a dedicated, dismissible onboarding route with five companion choices, accessible descriptions, a reduced-motion preview, and an explicit “Choose companion” action. Users may defer the selection and return later from Settings; deferment never blocks core music features.

Once selected, the roaming companion is rendered by a global overlay owned by a `CompanionProvider`. It remains above page content but below modal dialogs, checkout, and sensitive entry flows. The overlay honors `prefers-reduced-motion`, pauses while the document is hidden, never captures keyboard focus during passive roaming, and exposes an accessible companion menu when selected. Users can turn roaming off while retaining their companion and progression.

## Progression and Safety

Experience is earned from meaningful, rate-limited Streama actions, not passive dwell time. Interaction events receive fixed, small experience amounts and are deduplicated by event source and time window. Level thresholds are server-owned. Skill suggestions are optional; a companion cannot message third parties, change a queue, purchase an item, join a group, or take any social action without a clear user confirmation.

Any AI-generated companion response is invoked only from a protected server procedure. The server passes a minimal, purpose-bound context—such as selected pet, unlocked skill, current route category, and opt-in listening summary—to the model. It excludes direct-message contents, payment data, authentication data, and hidden/private playlist content. Deterministic fallback copy is available whenever AI is unavailable.

## Real-Time Events

Companion progress is delivered through the existing authorized WebSocket bridge using the existing user-scoped channel convention. Events include `companion:experience`, `companion:skill_unlocked`, `companion:level_up`, and `companion:interaction`. Events contain only the recipient’s companion state and a short display-safe summary.

## Phased Delivery

The first integrated release includes selection, persistence, roaming controls, five distinct skill tracks, server-side progression, the companion overlay, and a compact activity panel. Advanced Evo concepts—breeding, marketplace, battles, and pet commerce—remain deferred until the core companion system demonstrates safe engagement and does not conflict with Streama’s existing rewards and payment systems.
