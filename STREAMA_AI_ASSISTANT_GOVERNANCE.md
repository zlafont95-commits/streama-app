# Streama Project-Wide AI Assistant Governance

> **Proprietary and confidential.** Copyright © 2026 **Zachary Lafontaine**. All rights reserved. Streama’s source code, assistant designs, prompts, models, documentation, and associated intellectual property may not be copied, modified, deployed, distributed, sublicensed, reverse engineered, or used commercially without Zachary Lafontaine’s prior written permission and a signed licensing agreement. Licensing inquiries: **zlafont95@gmail.com**.

**Status:** Implemented production foundation with a unified companion-led interface, pending deployment and real-user validation. The existing pets and their unique skill tracks remain independent and unchanged.

## Product boundary

The Streama Assistant is a **separate, optional, account-owned service presented inside the pet companion panel** across authenticated Streama features. Members now have one conversation surface: the pet can respond using its existing identity and skill track, while the Assistant can add bounded interface guidance when explicitly enabled. The Assistant is not a pet, does not replace pets, and must not manipulate pet affinity, levels, experience, or any pet skill. The two roles share only the member-entered message and fixed route category supplied for that request; their persistence, consent, and model boundaries remain separate.

“Continuous learning” means that the assistant can update a small, persisted set of **member-approved preference signals and direct feedback** over time. It does not mean that Streama silently trains a model on members’ private content, performs background model fine-tuning, stores raw conversation logs by default, profiles members from undisclosed data, or shares learning signals across accounts.

## Consent, memory, and retention

| Area | Enforced boundary |
|---|---|
| Opt-in | The assistant is disabled until the authenticated member explicitly enables it. |
| Learning signals | The service may retain only explicit preference selections and explicit helpful/not-helpful feedback attributed to the signed-in member. |
| Memory scope | Memory is private to one Streama account; it never includes another member’s data or a cross-account profile. |
| Memory controls | The member can disable the assistant and clear every stored assistant preference or feedback signal. Clearing memory is a server-owned deletion and immediately prevents that data from being used for future assistant context. |
| Prompt content | Assistant prompts receive only the enabled state, explicit preferences, bounded feedback aggregates, the current fixed internal route category, and the member’s current message capped at 500 characters. Pet prompts remain governed by `COMPANION_AI_GOVERNANCE.md`; the Assistant never receives pet state or skill data. |
| Prohibited prompt content | No payment data, provider credentials, raw private chat, private listening history, social relationship details, banking data, authentication data, unapproved catalog data, or personal data from other members may enter the prompt. |
| Retention | Raw assistant messages and raw model responses are not saved as memory. Assistant preferences and feedback records remain only until the member clears them or disables the assistant. |

## Model and action boundaries

The model is invoked only on the server through Streama’s existing server-owned helper. The browser receives a bounded response, a visible fallback state if the model is unavailable, and at most one internal destination selected by a server-owned allowlist. The model cannot select a URL.

> The assistant is advisory, never autonomous. It cannot navigate, create, edit, delete, play, purchase, subscribe, redeem points, send messages, invite people, change privacy settings, or alter account data without a member explicitly initiating and confirming the action through the normal Streama feature controls.

The assistant must not claim catalog availability, payment completion, licensing rights, activity state, subscriptions, user preferences, LiveKit presence, or provider results unless a server query has supplied that verified data. When a required provider or persisted record is unavailable, it must say so clearly rather than fabricate an answer.

## Required launch evidence

| Gate | Required evidence |
|---|---|
| Consent | Separate-account tests show the assistant stays disabled until enabled and retains no learning signal before consent. |
| Isolation | Server procedures scope reads, updates, feedback, and clear-memory deletion to the authenticated account. |
| Privacy | Contract tests prove excluded sensitive sources are not included in prompts. |
| Action control | The UI presents only server-allowlisted internal destinations and requires a member confirmation click. |
| Failure behavior | Model outages return a clear fallback without storing raw member input or provider details. |
| Pet preservation | Regression coverage proves the unified panel does not mutate companion state from Assistant actions, keeps the pet’s distinct skill controls, and removes the duplicate standalone overlay. |
| Real-device validation | After deployment, validate keyboard, screen-reader, mobile, disabled, clear-memory, and model-fallback states. |

## Change control

Any new persistent signal, prompt data field, external integration, tool/action, autonomous behavior, model provider, or retention period requires a documented privacy and security review before implementation and release.
