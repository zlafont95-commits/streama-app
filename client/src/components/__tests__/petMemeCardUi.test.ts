import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..");
const read = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8");

describe("Pet MemeCard production interface", () => {
  it("keeps the collection, market, trade, and print routes lazy while preserving explicit unavailable boundaries", () => {
    const app = read("App.tsx");
    const page = read("pages/PetMemeCards.tsx");
    expect(app).toContain('const PetMemeCards = lazy(() => import("@/pages/PetMemeCards"))');
    expect(app).toContain('path="/memecards/market"');
    expect(app).toContain('path="/memecards/trade"');
    expect(app).toContain('path="/memecards/print"');
    expect(page).toContain("No value, sale, payout, print, or grading outcome is implied");
    expect(page).toContain("Prepare provider-gated listing");
    expect(page).toContain("No card ownership transfer can be completed from this page.");
    expect(page).toContain("Only accepted Streama friends may receive a trade request.");
    expect(page).toContain("Prepare unavailable trade request");
    expect(page).toContain("trpc.petMemeCard.holograph.useQuery");
    expect(page).toContain("Holograph art mode");
  });
});
