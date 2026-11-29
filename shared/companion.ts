/**
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 *
 * Proprietary Streama companion domain model. This source may be used only
 * within authorized Streama products and may not be copied, redistributed,
 * reverse engineered, or used to create a competing service without prior
 * written permission from the copyright holder.
 */
export const COMPANION_TYPES = ["lumina", "rhythmix", "sonicwing", "harmonia", "echoform"] as const;
export type CompanionType = (typeof COMPANION_TYPES)[number];

export const COMPANION_SKILLS = ["discovery_sense", "queue_flow", "party_pulse", "social_harmony", "echo_memory"] as const;
export type CompanionSkill = (typeof COMPANION_SKILLS)[number];

export const COMPANION_ROUTE_CATEGORIES = ["discover", "playlists", "watch_party", "social", "rewards", "history", "general"] as const;
export type CompanionRouteCategory = (typeof COMPANION_ROUTE_CATEGORIES)[number];

export const COMPANION_SKILL_BY_TYPE: Record<CompanionType, CompanionSkill> = {
  lumina: "discovery_sense",
  rhythmix: "queue_flow",
  sonicwing: "party_pulse",
  harmonia: "social_harmony",
  echoform: "echo_memory",
};

export function getActiveCompanionSkill<T extends { skill: string }>(
  petType: CompanionType,
  skills: readonly T[],
): T | undefined {
  return skills.find(candidate => candidate.skill === COMPANION_SKILL_BY_TYPE[petType]);
}

export const COMPANION_LABELS: Record<CompanionType, { label: string; skillLabel: string; description: string }> = {
  lumina: { label: "Lumina", skillLabel: "Discovery Sense", description: "A curious guide for music discovery and saved listening trails." },
  rhythmix: { label: "Rhythmix", skillLabel: "Queue Flow", description: "A lively coach for queues, transitions, and listening momentum." },
  sonicwing: { label: "SonicWing", skillLabel: "Party Pulse", description: "A social host for watch parties, live sessions, and shared moments." },
  harmonia: { label: "Harmonia", skillLabel: "Social Harmony", description: "A thoughtful ally for friendly groups and collaborative listening." },
  echoform: { label: "Echoform", skillLabel: "Echo Memory", description: "A reflective companion for private listening memories and recaps." },
};

export const COMPANION_GROWTH_GOALS: Record<CompanionType, { title: string; description: string; href: string; actionLabel: string }> = {
  lumina: { title: "Follow a discovery trail", description: "Explore music you enjoy, then save a favorite to grow Discovery Sense.", href: "/discover", actionLabel: "Explore discovery" },
  rhythmix: { title: "Shape a shared queue", description: "Create or refine a playlist to build Rhythmix’s Queue Flow.", href: "/playlists", actionLabel: "Open playlists" },
  sonicwing: { title: "Join a shared session", description: "Take part in a watch party or shared stream to grow Party Pulse.", href: "/watch-party", actionLabel: "Find a watch party" },
  harmonia: { title: "Strengthen your circle", description: "Join a streaming group and contribute thoughtfully to grow Social Harmony.", href: "/streaming-groups", actionLabel: "Browse groups" },
  echoform: { title: "Reflect on a listening moment", description: "Review your listening history to grow Echo Memory privately.", href: "/listening-history", actionLabel: "View listening history" },
};

/**
 * Companion navigation is deliberately constrained to Streama-owned, known-safe
 * destinations. A model may explain an optional next step but never selects an
 * arbitrary URL or navigates the member without their explicit confirmation.
 */
export const COMPANION_NAVIGATION_DESTINATIONS: Record<CompanionRouteCategory, { path: string; label: string }> = {
  discover: { path: "/discover", label: "Explore discovery" },
  playlists: { path: "/playlists", label: "Open playlists" },
  watch_party: { path: "/watch-party", label: "Find a watch party" },
  social: { path: "/social-hub", label: "Open Social Hub" },
  rewards: { path: "/rewards", label: "View rewards" },
  history: { path: "/listening-history", label: "View listening history" },
  general: { path: "/companion", label: "Open My Companion" },
};

export const COMPANION_EVOLUTION_STAGES = [
  { key: "spark", label: "Spark", minLevel: 1, description: "Learning the rhythm of your Streama journey." },
  { key: "groove", label: "Groove", minLevel: 5, description: "Settling into a distinct companion skill." },
  { key: "resonance", label: "Resonance", minLevel: 10, description: "Creating stronger moments around music and community." },
  { key: "harmony", label: "Harmony", minLevel: 15, description: "Confidently expressing a fully developed companion role." },
  { key: "legend", label: "Legend", minLevel: 20, description: "Reaching the highest current evolution milestone." },
] as const;

/**
 * Legend is the highest server-owned companion evolution stage. Reaching this
 * level unlocks a collectible-readiness record; it does not mint an NFT,
 * connect a wallet, create a listing, or imply any financial value.
 */
export const COMPANION_COLLECTIBLE_MIN_LEVEL = 20;
export const COMPANION_COLLECTIBLE_TERMS_VERSION = "streama-companion-collectible-v1";

export type CompanionEvolutionStage = (typeof COMPANION_EVOLUTION_STAGES)[number];

export function getCompanionEvolution(level: number): { current: CompanionEvolutionStage; next: CompanionEvolutionStage | null } {
  const normalizedLevel = Math.max(1, Math.min(20, Math.floor(level)));
  const index = COMPANION_EVOLUTION_STAGES.reduce((best, stage, stageIndex) => (stage.minLevel <= normalizedLevel ? stageIndex : best), 0);
  return { current: COMPANION_EVOLUTION_STAGES[index], next: COMPANION_EVOLUTION_STAGES[index + 1] ?? null };
}

export function isCompanionCollectibleEligible(level: number) {
  return Math.floor(level) >= COMPANION_COLLECTIBLE_MIN_LEVEL;
}
