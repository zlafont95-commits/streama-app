/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Companion collectible-readiness is deliberately off-chain. It creates a
 * server-owned eligibility/consent record only and never mints, lists, values,
 * markets, transfers, or trades a companion.
 */
import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { companionCollectibles, companionSkillProgress, userCompanions } from "../../drizzle/schema";
import { COMPANION_COLLECTIBLE_MIN_LEVEL, COMPANION_COLLECTIBLE_TERMS_VERSION, COMPANION_LABELS, COMPANION_SKILL_BY_TYPE, getCompanionEvolution, isCompanionCollectibleEligible, type CompanionType } from "../../shared/companion";
import { getDb } from "../db";

function collectibleMetadata(companion: typeof userCompanions.$inferSelect, skillLevel: number) {
  const petType = companion.petType as CompanionType;
  const evolution = getCompanionEvolution(companion.level).current;
  return {
    schema: "streama-companion-collectible/v1",
    displayName: companion.displayName,
    petType,
    companionLabel: COMPANION_LABELS[petType].label,
    evolutionStage: evolution.key,
    evolutionLabel: evolution.label,
    level: companion.level,
    affinity: companion.affinity,
    signatureSkill: COMPANION_SKILL_BY_TYPE[petType],
    signatureSkillLevel: skillLevel,
  };
}

export async function getCompanionCollectibleState(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [companion] = await db.select().from(userCompanions).where(eq(userCompanions.userId, userId)).limit(1);
  if (!companion) return { companion: null, collectible: null, eligible: false, requiredLevel: COMPANION_COLLECTIBLE_MIN_LEVEL, reason: "Choose a companion to begin its collectible journey." };
  const [skill] = await db.select().from(companionSkillProgress).where(and(eq(companionSkillProgress.companionId, companion.id), eq(companionSkillProgress.skill, COMPANION_SKILL_BY_TYPE[companion.petType as CompanionType]))).limit(1);
  const [collectible] = await db.select().from(companionCollectibles).where(and(eq(companionCollectibles.companionId, companion.id), eq(companionCollectibles.ownerId, userId))).limit(1);
  const eligible = isCompanionCollectibleEligible(companion.level);
  return {
    companion,
    collectible: collectible ?? null,
    eligible,
    requiredLevel: COMPANION_COLLECTIBLE_MIN_LEVEL,
    metadataPreview: collectibleMetadata(companion, skill?.level ?? 1),
    reason: eligible ? "Legend companions may prepare an owner-approved collectible record." : `Reach Legend at level ${COMPANION_COLLECTIBLE_MIN_LEVEL} to unlock collectible readiness.`,
  };
}

export async function approveCompanionCollectible(userId: number, ownerAcknowledgement: boolean) {
  if (!ownerAcknowledgement) throw new Error("Owner acknowledgement is required before preparing collectible metadata");
  const state = await getCompanionCollectibleState(userId);
  const companion = state.companion;
  if (!companion || !state.eligible) throw new Error(`Only Legend companions at level ${COMPANION_COLLECTIBLE_MIN_LEVEL} can prepare collectible metadata`);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const snapshot = JSON.stringify(state.metadataPreview);
  const fingerprint = createHash("sha256").update(snapshot).digest("hex");
  if (state.collectible) {
    await db.update(companionCollectibles).set({ status: "approved", termsVersion: COMPANION_COLLECTIBLE_TERMS_VERSION, ownerConsentAt: new Date(), metadataSnapshot: snapshot, metadataFingerprint: fingerprint }).where(and(eq(companionCollectibles.id, state.collectible.id), eq(companionCollectibles.companionId, companion.id), eq(companionCollectibles.ownerId, userId)));
  } else {
    await db.insert(companionCollectibles).values({ companionId: companion.id, ownerId: userId, status: "approved", termsVersion: COMPANION_COLLECTIBLE_TERMS_VERSION, ownerConsentAt: new Date(), metadataSnapshot: snapshot, metadataFingerprint: fingerprint });
  }
  return getCompanionCollectibleState(userId);
}

export async function revokeCompanionCollectibleApproval(userId: number) {
  const state = await getCompanionCollectibleState(userId);
  const companion = state.companion;
  if (!companion || !state.collectible) return state;
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(companionCollectibles).set({ status: "eligible", termsVersion: null, ownerConsentAt: null, metadataSnapshot: null, metadataFingerprint: null }).where(and(eq(companionCollectibles.id, state.collectible.id), eq(companionCollectibles.companionId, companion.id), eq(companionCollectibles.ownerId, userId)));
  return getCompanionCollectibleState(userId);
}
