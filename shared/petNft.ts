/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

import { COMPANION_COLLECTIBLE_MIN_LEVEL } from "./companion";

const COMMON_GATES = [
  "Network and token standard approval",
  "Wallet/signing and provider approval",
  "Exact art, public metadata, rights and storage review",
  "Marketplace, legal, privacy, age and regional policy",
  "Timestamped fees, separate transaction consent and verified status/retry handling",
] as const;

/** Product direction only. These policies cannot authorize or execute a transaction. */
export const PET_NFT_PRODUCTS = [
  {
    kind: "snapshot_card",
    label: "Fixed pet snapshot NFT",
    available: false,
    transactionsEnabled: false,
    accountAccessTransferred: false,
    readinessMinimumLevel: COMPANION_COLLECTIBLE_MIN_LEVEL,
    intendedBehavior: "A fixed snapshot card of an eligible owned pet. Streama retains gameplay and progression control; selling the card would not transfer control of the live pet.",
    disclosure: "The existing Legend milestone is private-card readiness only, not approval to mint an NFT. Final art, immutable metadata, token rights and licensing still require approval.",
    unresolvedGates: [...COMMON_GATES, "Fixed-snapshot art/metadata and token-rights approval"],
  },
  {
    kind: "live_pet_ownership",
    label: "Live-pet ownership NFT",
    available: false,
    transactionsEnabled: false,
    accountAccessTransferred: false,
    readinessMinimumLevel: null,
    intendedBehavior: "A separate proposed token intended to transfer control of an evolving pet after verified ownership reconciliation. It would not transfer a Streama account, credentials or unrelated account data.",
    disclosure: "No live-pet eligibility threshold or control-transfer policy is approved. Progression authority, resale/transfer reconciliation, recovery, bans, pet death and Streama shutdown behavior remain unresolved.",
    unresolvedGates: [
      ...COMMON_GATES,
      "Live-pet eligibility threshold and progression authority",
      "Resale/transfer reconciliation and duplicate-control prevention",
      "Ownership recovery and dispute rules",
      "Bans and moderation effects",
      "Pet death and permanence rules",
      "Streama shutdown and service-continuity rights",
    ],
  },
] as const;

export type PetNftProductKind = (typeof PET_NFT_PRODUCTS)[number]["kind"];
