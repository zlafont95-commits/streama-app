// Copyright (c) 2026 Streama. All Rights Reserved.

export type CreationOrigin =
  | "streama_native"
  | "external_platform"
  | "external_agent"
  | "device_upload";

export type ScreeningStatus = "pending_review" | "approved" | "rejected";

export type PayoutDestinationType = "bank_account" | "blockchain_wallet";

export interface CreatorSubmissionFilter {
  title: string;
  origin: CreationOrigin;
  sourceUrl?: string;
  deviceFileName?: string;
  visibility: "personal" | "public";
  forSale: boolean;
  priceCents: number; // $0 listing fee always; minimum $2.00 (200 cents) if forSale = true
  attestsOriginalCreator: boolean;
  attestsNoThirdPartyCopyright: boolean;
  payoutDestination: PayoutDestinationType;
  payoutTarget?: string;
}

export const MIN_SALE_PRICE_CENTS = 200; // $2.00 minimum sale price
export const MIN_STREAMA_CUT_CENTS = 35; // $0.35 (35¢) minimum Streama cut per sale

/**
 * Fee schedule:
 * - Listing fee: $0.00 (100% free to post or list for sale)
 * - Minimum Streama cut on any paid sale ($2.00+): $0.35 (35¢)
 * - Native Streama creations: 8% Streama fee (min 35¢) / remainder to creator
 * - External platform, external AI agent, or device uploads: 12% Streama fee (min 35¢) / remainder to creator
 * - Subscriptions, video calls, and existing marketplace pricing remain unchanged.
 */
export function calculateCreationSplit(origin: CreationOrigin, grossPriceCents: number) {
  const safeGross = Math.max(0, Math.round(grossPriceCents));
  const streamaFeeBps = origin === "streama_native" ? 800 : 1200; // 8.00% vs 12.00%

  if (safeGross === 0) {
    return {
      listingFeeCents: 0,
      streamaFeePercent: streamaFeeBps / 100,
      creatorSharePercent: (10000 - streamaFeeBps) / 100,
      minimumApplied: false,
      grossPriceCents: 0,
      streamaCutCents: 0,
      creatorPayoutCents: 0,
    };
  }

  const percentageCutCents = Math.round((safeGross * streamaFeeBps) / 10000);
  const streamaCutCents = Math.min(safeGross, Math.max(MIN_STREAMA_CUT_CENTS, percentageCutCents));
  const creatorPayoutCents = safeGross - streamaCutCents;
  const minimumApplied = percentageCutCents < MIN_STREAMA_CUT_CENTS;

  const effectiveStreamaPercent = Number(((streamaCutCents / safeGross) * 100).toFixed(2));
  const effectiveCreatorPercent = Number(((creatorPayoutCents / safeGross) * 100).toFixed(2));

  return {
    listingFeeCents: 0,
    streamaFeePercent: effectiveStreamaPercent,
    creatorSharePercent: effectiveCreatorPercent,
    minimumApplied,
    grossPriceCents: safeGross,
    streamaCutCents,
    creatorPayoutCents,
  };
}

export function validateOriginalityFilter(sub: CreatorSubmissionFilter): {
  valid: boolean;
  reason?: string;
} {
  if (!sub.title || sub.title.trim().length < 2) {
    return { valid: false, reason: "Creation title is required." };
  }
  if (!sub.attestsOriginalCreator || !sub.attestsNoThirdPartyCopyright) {
    return {
      valid: false,
      reason:
        "Blocked by Streama Originality Filter: You must confirm this work is your own creation and is not licensed or copyrighted by another person.",
    };
  }
  if (sub.forSale && sub.priceCents < MIN_SALE_PRICE_CENTS) {
    return {
      valid: false,
      reason: "Minimum sale price is $2.00 USD (so Streama receives at least $0.35 after checkout).",
    };
  }
  if (sub.forSale && (!sub.payoutTarget || sub.payoutTarget.trim().length < 4)) {
    return {
      valid: false,
      reason: "Configure a connected payout account or blockchain wallet to receive your creator payout.",
    };
  }
  return { valid: true };
}
