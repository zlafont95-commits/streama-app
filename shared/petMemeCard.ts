/**
 * PROPRIETARY AND CONFIDENTIAL
 * Streama © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Pet MemeCard domain contracts. This module does not establish a market price,
 * blockchain asset, payment entitlement, or provider connection.
 */
export const PET_CARD_TERMS_VERSION = "2026-08-23";

export const PET_CARD_RARITIES = ["common", "uncommon", "rare", "epic", "mythic"] as const;
export type PetCardRarity = (typeof PET_CARD_RARITIES)[number];

export const PET_CARD_PRINT_FINISHES = ["matte", "glossy", "holofoil", "embossed"] as const;
export type PetCardPrintFinish = (typeof PET_CARD_PRINT_FINISHES)[number];

export const MEMECARD_DESTINATIONS = {
  collection: { path: "/memecards", label: "My MemeCards" },
  marketplace: { path: "/memecards/market", label: "MemeCard Market" },
  trade: { path: "/memecards/trade", label: "Trade Desk" },
  print: { path: "/memecards/print", label: "Print Studio" },
} as const;

export type MemeCardDestinationKey = keyof typeof MEMECARD_DESTINATIONS;

export function sellerRevenueSplit(subscriptionTier: string, subscriptionStatus: string) {
  const isPremium = subscriptionStatus === "active" && ["premium_monthly", "premium_yearly", "student", "family"].includes(subscriptionTier);
  return isPremium
    ? { sellerBasisPoints: 7000, platformBasisPoints: 3000, sellerLabel: "Premium seller" as const }
    : { sellerBasisPoints: 4500, platformBasisPoints: 5500, sellerLabel: "Standard seller" as const };
}

export function calculateRevenueSplit(amountCents: number, subscriptionTier: string, subscriptionStatus: string) {
  if (!Number.isInteger(amountCents) || amountCents < 1) throw new Error("A positive whole-cent amount is required");
  const split = sellerRevenueSplit(subscriptionTier, subscriptionStatus);
  const sellerAmountCents = Math.floor((amountCents * split.sellerBasisPoints) / 10_000);
  return { ...split, grossAmountCents: amountCents, sellerAmountCents, platformAmountCents: amountCents - sellerAmountCents };
}

export function rarityFromVerifiedStats(level: number, affinity: number) {
  const score = Math.max(0, Math.min(100, Math.round(level * 1.2 + affinity * 0.42)));
  const rarity: PetCardRarity = score >= 90 ? "mythic" : score >= 72 ? "epic" : score >= 52 ? "rare" : score >= 30 ? "uncommon" : "common";
  return { score, rarity };
}
