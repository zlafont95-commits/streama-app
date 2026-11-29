/**
 * PROPRIETARY AND CONFIDENTIAL
 * Streama © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The Pet MemeCard service intentionally fails closed for marketplace payments,
 * seller payouts, physical printing, and third-party grading until a provider
 * integration has verified the relevant operation.
 */
import { and, eq, inArray, or } from "drizzle-orm";
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import {
  companionCollectibles,
  companionSkillProgress,
  petCardGrading,
  petCardListings,
  petCardMemeCaptions,
  petCardPrintJobs,
  petCardProvenance,
  petCardTradeItems,
  petCardTrades,
  petCardTransactions,
  petMemeCards,
  userFriendships,
  userCompanions,
  users,
} from "../../drizzle/schema";
import { COMPANION_SKILL_BY_TYPE, type CompanionType } from "../../shared/companion";
import { calculateRevenueSplit, rarityFromVerifiedStats, type PetCardPrintFinish } from "../../shared/petMemeCard";
import { ENV } from "../_core/env";
import { getDb } from "../db";
import { uploadJSONToIPFS } from "./ipfsService";

const MARKETPLACE_UNAVAILABLE = "Pet MemeCard marketplace purchases and seller payouts are unavailable until Streama has verified marketplace provider onboarding, seller identity, payout, refund, dispute, tax, and compliance workflows.";
const PRINT_UNAVAILABLE = "Pet MemeCard physical printing is unavailable until Streama has a verified print-fulfillment provider, shipping, tax, and refund workflow.";
const GRADING_UNAVAILABLE = "Pet MemeCard grading is unavailable until Streama has a verified grading-provider workflow.";
const HOLOGRAPH_UNAVAILABLE = "Physical holograph verification is unavailable until Streama has a verified production partner, signed identifier workflow, anti-replay controls, and fraud-resolution process.";

function fingerprint(payload: unknown) {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

function cardSerial(companionId: number) {
  return `STRM-${new Date().getUTCFullYear()}-${companionId.toString(36).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

async function requireOwnedCard(userId: number, cardId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [card] = await db.select().from(petMemeCards).where(and(eq(petMemeCards.id, cardId), eq(petMemeCards.ownerId, userId))).limit(1);
  if (!card) throw new Error("This MemeCard is not available to your account");
  return card;
}

async function appendProvenance(cardId: string, actorId: number, eventType: typeof petCardProvenance.$inferInsert.eventType, payload: Record<string, unknown>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const payloadFingerprint = fingerprint(payload);
  let ipfsCid: string | null = null;
  try {
    const pinned = await uploadJSONToIPFS({ schema: "streama-pet-memecard-provenance/v1", cardId, eventType, payloadFingerprint, createdAt: new Date().toISOString() }, `streama-memecard-${cardId}-${eventType}.json`);
    ipfsCid = pinned.ipfsHash;
  } catch {
    // Provider absence is a truthful unavailable state. The append-only local
    // provenance fingerprint remains auditable and no CID is invented.
  }
  await db.insert(petCardProvenance).values({ id: randomUUID(), cardId, eventType, actorId, payloadFingerprint, ipfsCid });
  return { payloadFingerprint, ipfsCid };
}

export async function getPetMemeCardState(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [cards, listings, printJobs, trades, companions, collectibles] = await Promise.all([
    db.select().from(petMemeCards).where(eq(petMemeCards.ownerId, userId)),
    db.select().from(petCardListings).where(eq(petCardListings.sellerId, userId)),
    db.select().from(petCardPrintJobs).where(eq(petCardPrintJobs.ownerId, userId)),
    db.select().from(petCardTrades).where(eq(petCardTrades.proposerId, userId)),
    db.select().from(userCompanions).where(eq(userCompanions.userId, userId)).limit(1),
    db.select().from(companionCollectibles).where(and(eq(companionCollectibles.ownerId, userId), eq(companionCollectibles.status, "approved"))).limit(1),
  ]);
  return {
    cards,
    listings,
    printJobs,
    trades,
    companion: companions[0] ?? null,
    collectibleApproved: Boolean(collectibles[0]?.ownerConsentAt),
    marketplace: { available: false, reason: MARKETPLACE_UNAVAILABLE },
    printing: { available: false, reason: PRINT_UNAVAILABLE },
    grading: { available: false, reason: GRADING_UNAVAILABLE },
  };
}

export async function mintPetMemeCard(userId: number, companionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [companion] = await db.select().from(userCompanions).where(and(eq(userCompanions.id, companionId), eq(userCompanions.userId, userId))).limit(1);
  if (!companion) throw new Error("Choose a companion you own before creating a MemeCard");
  const [collectible] = await db.select().from(companionCollectibles).where(and(eq(companionCollectibles.companionId, companionId), eq(companionCollectibles.ownerId, userId), eq(companionCollectibles.status, "approved"))).limit(1);
  if (!collectible?.ownerConsentAt) throw new Error("Prepare and approve the companion collectible record before creating a MemeCard");
  const [existing] = await db.select().from(petMemeCards).where(eq(petMemeCards.companionId, companionId)).limit(1);
  if (existing) return existing;
  const signatureSkill = COMPANION_SKILL_BY_TYPE[companion.petType as CompanionType];
  const [skill] = await db.select().from(companionSkillProgress).where(and(eq(companionSkillProgress.companionId, companionId), eq(companionSkillProgress.skill, signatureSkill))).limit(1);
  const rarity = rarityFromVerifiedStats(companion.level, companion.affinity);
  const metadata = {
    schema: "streama-pet-memecard/v1",
    displayName: companion.displayName,
    petType: companion.petType,
    level: companion.level,
    affinity: companion.affinity,
    signatureSkill,
    signatureSkillLevel: skill?.level ?? 1,
    rarity,
    generatedAt: new Date().toISOString(),
  };
  const card = {
    id: randomUUID(), companionId, ownerId: userId, serialNumber: cardSerial(companionId), status: "minted" as const,
    rarity: rarity.rarity, rarityScore: rarity.score, condition: "mint" as const, generation: 1, cardArtMode: "holograph" as const,
    metadataSnapshot: JSON.stringify(metadata), metadataFingerprint: fingerprint(metadata), qrNonce: randomBytes(24).toString("hex"), provenanceStatus: "pending" as const, mintedAt: new Date(),
  };
  await db.insert(petMemeCards).values(card);
  const provenance = await appendProvenance(card.id, userId, "minted", metadata);
  if (provenance.ipfsCid) await db.update(petMemeCards).set({ provenanceCid: provenance.ipfsCid, provenanceStatus: "pinned" }).where(eq(petMemeCards.id, card.id));
  else await db.update(petMemeCards).set({ provenanceStatus: "unavailable" }).where(eq(petMemeCards.id, card.id));
  return (await db.select().from(petMemeCards).where(eq(petMemeCards.id, card.id)).limit(1))[0]!;
}

export async function createPetMemeCaption(userId: number, cardId: string, tone: "wholesome" | "playful" | "lore", caption: string) {
  const card = await requireOwnedCard(userId, cardId);
  const cleanCaption = caption.trim();
  if (!cleanCaption || cleanCaption.length > 280) throw new Error("A caption between 1 and 280 characters is required");
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const created = { id: randomUUID(), cardId: card.id, tone, caption: cleanCaption, source: "owner" as const, selected: false };
  await db.insert(petCardMemeCaptions).values(created);
  return created;
}

export async function selectPetMemeCaption(userId: number, cardId: string, captionId: string) {
  await requireOwnedCard(userId, cardId);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [caption] = await db.select().from(petCardMemeCaptions).where(and(eq(petCardMemeCaptions.id, captionId), eq(petCardMemeCaptions.cardId, cardId))).limit(1);
  if (!caption) throw new Error("Caption not found for this MemeCard");
  await db.transaction(async tx => {
    await tx.update(petCardMemeCaptions).set({ selected: false }).where(eq(petCardMemeCaptions.cardId, cardId));
    await tx.update(petCardMemeCaptions).set({ selected: true }).where(eq(petCardMemeCaptions.id, captionId));
    await tx.update(petMemeCards).set({ selectedCaptionId: captionId }).where(eq(petMemeCards.id, cardId));
  });
  await appendProvenance(cardId, userId, "caption_locked", { captionId, captionFingerprint: fingerprint(caption.caption) });
  return { selectedCaptionId: captionId };
}

export async function getPetMemeCardVerification(userId: number, cardId: string) {
  const card = await requireOwnedCard(userId, cardId);
  if (!ENV.cookieSecret) return { available: false, reason: "Verification signing is unavailable until Streama has a production cookie secret." };
  const signature = createHmac("sha256", ENV.cookieSecret).update(`${card.id}:${card.qrNonce}:${card.metadataFingerprint}`).digest("hex");
  return { available: true, serialNumber: card.serialNumber, payload: `streama://memecard/verify/${card.id}?n=${card.qrNonce}&s=${signature}`, provenanceStatus: card.provenanceStatus, provenanceCid: card.provenanceCid };
}

export async function getPetMemeCardHolograph(userId: number, cardId: string) {
  const card = await requireOwnedCard(userId, cardId);
  return {
    cardArtMode: card.cardArtMode,
    serialNumber: card.serialNumber,
    available: false,
    reason: HOLOGRAPH_UNAVAILABLE,
  };
}

export async function createPetMemeCardListing(userId: number, cardId: string, listingType: "fixed" | "auction" | "bid_request", askingAmountCents: number) {
  const card = await requireOwnedCard(userId, cardId);
  if (card.status !== "minted") throw new Error("Only minted cards may enter the listing workflow");
  if (!Number.isInteger(askingAmountCents) || askingAmountCents < 1) throw new Error("A positive whole-cent asking amount is required");
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [seller] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!seller) throw new Error("Seller account not found");
  const revenue = calculateRevenueSplit(askingAmountCents, seller.subscriptionTier, seller.subscriptionStatus);
  const listing = { id: randomUUID(), cardId, sellerId: userId, listingType, askingAmountCents, status: "unavailable" as const };
  await db.insert(petCardListings).values(listing);
  await db.insert(petCardTransactions).values({ id: randomUUID(), cardId, listingId: listing.id, buyerId: userId, sellerId: userId, grossAmountCents: revenue.grossAmountCents, sellerAmountCents: revenue.sellerAmountCents, platformAmountCents: revenue.platformAmountCents, provider: "unavailable", status: "unavailable" });
  return { listing, revenue, available: false, reason: MARKETPLACE_UNAVAILABLE };
}

export async function createPetMemeCardTrade(userId: number, recipientId: number, offeredCardIds: string[]) {
  if (recipientId === userId) throw new Error("You cannot propose a trade with yourself");
  const uniqueCardIds = [...new Set(offeredCardIds)];
  if (!uniqueCardIds.length || uniqueCardIds.length > 6) throw new Error("A trade must include between one and six cards");
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const [friendship] = await db.select().from(userFriendships).where(and(
    eq(userFriendships.status, "accepted"),
    or(
      and(eq(userFriendships.requesterId, userId), eq(userFriendships.recipientId, recipientId)),
      and(eq(userFriendships.requesterId, recipientId), eq(userFriendships.recipientId, userId)),
    ),
  )).limit(1);
  if (!friendship) throw new Error("Trade requests are limited to accepted Streama friends");
  const owned = await db.select().from(petMemeCards).where(and(eq(petMemeCards.ownerId, userId), inArray(petMemeCards.id, uniqueCardIds)));
  if (owned.length !== uniqueCardIds.length) throw new Error("Each offered MemeCard must be owned by your account");
  const trade = { id: randomUUID(), proposerId: userId, recipientId, status: "unavailable" as const };
  await db.transaction(async tx => {
    await tx.insert(petCardTrades).values(trade);
    await tx.insert(petCardTradeItems).values(owned.map(card => ({ id: randomUUID(), tradeId: trade.id, cardId: card.id, offeredByUserId: userId })));
  });
  for (const card of owned) await appendProvenance(card.id, userId, "trade_proposed", { tradeId: trade.id, recipientId });
  return { trade, available: false, reason: "Atomic peer-to-peer trades remain unavailable until Streama has a verified consent, identity, tax, dispute, and provider-backed settlement policy." };
}

export async function requestPetMemeCardPrint(userId: number, cardId: string, finish: PetCardPrintFinish) {
  const card = await requireOwnedCard(userId, cardId);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const job = { id: randomUUID(), cardId: card.id, ownerId: userId, finish, status: "unavailable" as const, verificationToken: randomBytes(32).toString("hex") };
  await db.insert(petCardPrintJobs).values(job);
  await appendProvenance(card.id, userId, "print_requested", { printJobId: job.id, finish });
  return { job, available: false, reason: PRINT_UNAVAILABLE };
}

export async function requestPetMemeCardGrading(userId: number, cardId: string) {
  const card = await requireOwnedCard(userId, cardId);
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const grading = { id: randomUUID(), cardId: card.id, ownerId: userId, status: "unavailable" as const };
  await db.insert(petCardGrading).values(grading);
  return { grading, available: false, reason: GRADING_UNAVAILABLE };
}
