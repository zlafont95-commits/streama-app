# Streama AI Companion Governance

> **Proprietary and confidential.** Copyright © 2026 **Zachary Lafontaine**. All rights reserved. Streama’s source code, companion designs, prompts, models, documentation, trademarks, and associated intellectual property may not be copied, modified, deployed, distributed, sublicensed, reverse engineered, or used commercially without Zachary Lafontaine’s prior written permission and a signed licensing agreement. Licensing inquiries: **zlafont95@gmail.com**.

**Status:** Implemented production foundation, pending deployment and real-user validation.  
**Last verified:** August 22, 2026.

## Purpose and scope

Streama’s companion is an **optional, authenticated, user-owned experience**. A member chooses one companion, gives it a display name, and grows that companion through server-verified Streama interactions. Each companion has exactly one distinct skill track: Lumina—Discovery Sense; Rhythmix—Queue Flow; SonicWing—Party Pulse; Harmonia—Social Harmony; and Echoform—Echo Memory.

The companion appears across the authenticated application shell but is suppressed on payment, subscription, OAuth callback, and companion multiplayer routes. Its panel now provides the single user-facing conversation surface for both the pet and the separately persisted, optional Streama Assistant. The pet can offer short contextual guidance tied to its own skill, while the Assistant can explain optional next steps and present a server-allowlisted Streama destination. Neither role can navigate, purchase, communicate with other members, alter a queue, issue an invitation, or change account settings unless the member explicitly initiates and confirms the relevant action.

## Data and model boundaries

| Concern | Enforced boundary |
|---|---|
| Identity and progression | Companion identity, skill progress, interaction history, level, experience, affinity, and roaming preference are persisted server-side for the authenticated account. |
| Skill growth | Progression is awarded only by trusted server mutations with cooldowns. Client-originated progression is restricted to benign, rate-limited companion interactions. |
| Model access | The model call is server-owned through `invokeLLM`; no model credential is included in the client bundle or returned to a browser. |
| Model selection | The live catalog was checked on August 22, 2026. The companion explicitly uses `gpt-5-mini`; the helper defaults to that live-catalog-compatible model and respects a bounded output budget. |
| Prompt data | Prompts receive only companion type, verified level, verified skill level, the selected route category, and a member-entered message capped at 500 characters. They do not receive private media history, payment data, credentials, chat content, other-member data, or provider secrets. |
| Retention | Streama persists the companion records and minimal interaction metadata required for progression. It does not persist raw model prompts or replies as companion history. Any retention-policy change requires a documented privacy and security review before release. |
| Navigation | The server selects from a fixed internal route allowlist. The model never selects a URL, and the application navigates only after the member clicks the displayed action. |
| Failure behavior | If the model is unavailable, Streama returns a safe, non-personalized fallback and visibly tells the member. Mutation failures are surfaced through the companion’s accessible live status region. |

## Explicitly unavailable behavior

The companion must **not** claim a capability, recommendation, entitlement, catalog item, or personal insight that lacks persisted authorized data or provider confirmation. It must never fabricate music availability, payment status, licensing rights, social activity, user preferences, or LiveKit state. It does not have authority to buy, subscribe, transfer value, message others, schedule background work, or initiate side effects.

> The companion is an assistive interface, not an autonomous agent. The member remains in control of all navigation and feature actions.

## Release and operational gates

| Gate | Required evidence |
|---|---|
| Deployment | A permanent deployment must pass `/healthz`, authenticated companion selection, guidance, fallback, and user-confirmed navigation tests. |
| Model availability | Monitor server-side invocation failures, latency, and fallback frequency without logging member prompts, secrets, or sensitive data. |
| Privacy | Validate that prompt construction remains limited to the fields described above and that sensitive routes continue to suppress the overlay. |
| Accessibility | Verify keyboard operation, focus visibility, screen-reader status feedback, reduced-motion behavior, and mobile layout on real devices. |
| Realtime | Verify private companion progression updates using separate authenticated accounts; no cross-account companion state may be exposed. |
| Product changes | Any new autonomous action, external URL, new prompt data category, retention change, or model provider change requires a new privacy and security review before release. |

## Validation record

The latest complete release gate passed with **263 passing test files**, **1,694 passing tests**, and **2 intentional opt-in provider skips**, with zero TypeScript errors and a successful production build. Companion regressions cover persistent skill mapping, safe destination allowlisting, server-owned model usage, explicit model fallback disclosure, mutation-error status, reduced-motion behavior, sensitive-route suppression, user-confirmed navigation, active signature-skill selection independent of persisted ordering, and the documented consent, prompt-data, retention, and non-autonomy contract.
