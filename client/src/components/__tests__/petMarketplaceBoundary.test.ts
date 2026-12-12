import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  filterPetMarketplaceItems,
  PET_MARKETPLACE_CATEGORIES,
  PET_MARKETPLACE_ITEMS,
} from "../../lib/petMarketplaceCatalog";

const root = resolve(import.meta.dirname, "../../../..");
const read = (relative: string) =>
  readFileSync(resolve(root, relative), "utf8");
const page = read("client/src/pages/PetMarketplace.tsx");
const app = read("client/src/App.tsx");
const navigation = read("client/src/lib/featureNavigation.ts");

describe("gated pet marketplace demo", () => {
  it("covers the requested companion-shopping categories with static demo-only cards", () => {
    const categories = PET_MARKETPLACE_CATEGORIES.map(item => item.id);
    expect(categories).toEqual([
      "all",
      "apparel",
      "accessories",
      "customization",
      "habitat",
      "upgrades",
      "care",
      "memecards",
      "companions",
      "breeding",
    ]);
    expect(PET_MARKETPLACE_ITEMS.length).toBeGreaterThanOrEqual(10);
    expect(
      PET_MARKETPLACE_ITEMS.every(item => item.availability === "demo-only")
    ).toBe(true);
    PET_MARKETPLACE_ITEMS.forEach(item => {
      expect(item).not.toHaveProperty("price");
      expect(item).not.toHaveProperty("owner");
      expect(item).not.toHaveProperty("inventory");
    });
    categories
      .filter(category => category !== "all")
      .forEach(category => {
        expect(
          PET_MARKETPLACE_ITEMS.some(item => item.category === category),
          category
        ).toBe(true);
      });
  });

  it("filters locally by category and case-insensitive text without changing the source catalog", () => {
    const total = PET_MARKETPLACE_ITEMS.length;
    expect(
      filterPetMarketplaceItems(PET_MARKETPLACE_ITEMS, "apparel", "").map(
        item => item.id
      )
    ).toEqual(["aurora-knit-wrap", "comet-step-booties"]);
    expect(
      filterPetMarketplaceItems(PET_MARKETPLACE_ITEMS, "all", "BREEDING").map(
        item => item.id
      )
    ).toEqual(["breeding-studio-concept"]);
    expect(
      filterPetMarketplaceItems(PET_MARKETPLACE_ITEMS, "memecards", "snapshot")
    ).toHaveLength(1);
    expect(
      filterPetMarketplaceItems(PET_MARKETPLACE_ITEMS, "care", "not-a-match")
    ).toHaveLength(0);
    expect(PET_MARKETPLACE_ITEMS).toHaveLength(total);
  });

  it("mounts as a searchable route while keeping external and account action APIs out of the demo page", () => {
    expect(app).toContain(
      'const PetMarketplace = lazy(() => import("@/pages/PetMarketplace"))'
    );
    expect(app).toContain(
      '<Route path="/companion/marketplace" component={PetMarketplace} />'
    );
    expect(navigation).toContain('label: "Pet Marketplace"');
    expect(navigation).toContain('route: "/companion/marketplace"');
    expect(page).not.toContain('href="/memecards"');
    expect(page).not.toMatch(
      /\btrpc\.|\bfetch\s*\(|\baxios\b|\bXMLHttpRequest\b/
    );
    expect(page).toContain("Browse-only demo. No transaction can happen here.");
    expect(page).toContain("Real purchases and payments");
    expect(page).toContain("private, off-chain, and untouched");
  });

  it("keeps breeding, pet transfer, and MemeCard mint/trade copy explicitly unavailable", () => {
    const cards = PET_MARKETPLACE_ITEMS.map(
      item => `${item.title} ${item.detail}`
    )
      .join(" ")
      .toLowerCase();
    expect(cards).toContain(
      "minting, token ownership, listing, sale, and trade remain unavailable"
    );
    expect(cards).toContain("ownership transfers are connected");
    expect(cards).toContain(
      "no breeding service, pairings, eligibility rules, genetics, offspring, or outcomes"
    );
    expect(page.replace(/\s+/g, " ")).toContain(
      "Not available to buy, mint, trade, transfer, or activate"
    );
  });
});
