import { describe, expect, it } from "vitest";
import { calculateRevenueSplit, rarityFromVerifiedStats } from "../petMemeCard";

describe("Pet MemeCard domain rules", () => {
  it("uses verified subscription state for whole-cent seller and platform split calculations", () => {
    expect(calculateRevenueSplit(1_999, "premium_monthly", "active")).toMatchObject({ sellerAmountCents: 1_399, platformAmountCents: 600, sellerBasisPoints: 7000 });
    expect(calculateRevenueSplit(1_999, "free", "active")).toMatchObject({ sellerAmountCents: 899, platformAmountCents: 1_100, sellerBasisPoints: 4500 });
  });

  it("derives rarity solely from persisted companion statistics without an invented market price", () => {
    expect(rarityFromVerifiedStats(1, 0)).toEqual({ score: 1, rarity: "common" });
    expect(rarityFromVerifiedStats(50, 100)).toEqual({ score: 100, rarity: "mythic" });
  });
});
