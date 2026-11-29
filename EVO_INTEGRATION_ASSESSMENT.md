# Evo → Streama Integration Assessment

## Ownership and Reuse Basis

The uploaded Evo archive states that its source and materials are proprietary to **Zachary Lafontaine**, which matches Streama’s stated ownership. The companion system can therefore be integrated as an internal project consolidation. The archive will be treated as a source of reusable interaction patterns and domain concepts; its duplicate payment, authentication, rate-limiting, and platform infrastructure will **not** be copied over Streama’s existing production implementations.

## Reusable Companion Capabilities

The archive contains a cohesive pet experience: pet selection and onboarding, roaming animation, behavior/mood state, AI dialogue concepts, customization, collection and progression, achievements, and real-time event types. The high-value modules are the companion-facing interfaces and interaction logic, including `PetOnboarding.tsx`, `RoamingPet.tsx`, `PetContext.tsx`, `petBehavior.ts`, `PetAIInteraction.tsx`, `PetSelection.tsx`, and the individual pet UI concepts.

| Evo capability | Streama integration decision | Rationale |
|---|---|---|
| Pet onboarding and selection | **Adapt** | Fits Streama’s first-account experience; must use Streama auth and persistence. |
| Roaming pet behavior | **Adapt and harden** | Fits cross-page companion presence; needs reduced-motion support, viewport-safe movement, and Streama UI layering. |
| Mood, energy, affection, and evolution | **Rebuild against Streama schema** | Needs server-owned progression and anti-tamper controls. |
| Pet-specific abilities | **Map to Streama features** | Each pet can assist with discovery, queues, watch parties, social groups, rewards, and listening habits. |
| AI conversation helpers | **Integrate server-side only** | Streama’s existing server LLM path keeps model access and rate controls off the client. |
| Pet shop, marketplace, breeding, battle, and duplicate payments | **Defer** | They expand scope, overlap current systems, and are not required for the requested companion launch. |
| Auth, payment, webhook, API, and rate-limit modules | **Do not merge** | Streama already has active implementations; duplicates would create conflicts and security risk. |

## Proposed Streama Companion Foundation

The initial integrated release will use four selectable companions inspired by the Evo concepts: **Lumina** for discovery and recommendations, **Rhythmix** for queue and listening momentum, **SonicWing** for watch parties and social sessions, and **Harmonia** for groups, chat, and community well-being. A fifth **Echoform** concept can follow once the core progression and assistive interactions are validated.

The companion will be a persistent, user-selectable overlay rendered above Streama pages but below dialogs and payment flows. It will react to approved application events, respect reduced-motion preferences, and offer a keyboard-accessible interaction surface. All experience points, skill levels, and unlocks will be persisted through Streama’s server and database rather than client-local state.

## Integration Boundaries

The integration must preserve the existing Streama schema, payment routers, WebSocket authorization, PWA behavior, marketing-consent controls, and launch gates. The companion may suggest actions and provide contextual assistance, but it must not impersonate the user, make payments, send messages, or initiate invitations without explicit user confirmation.
