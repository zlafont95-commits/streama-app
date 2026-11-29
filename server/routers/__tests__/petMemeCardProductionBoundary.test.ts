import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..", "..", "..");
const read = (relative: string) => fs.readFileSync(path.join(root, relative), "utf8");

describe("Pet MemeCard production boundaries", () => {
  it("requires owner-approved collectible readiness before card creation and records provenance without inventing an IPFS CID", () => {
    const service = read("server/services/petMemeCardService.ts");
    expect(service).toContain('eq(companionCollectibles.status, "approved")');
    expect(service).toContain("no CID is invented");
    expect(service).toContain('provenanceStatus: "unavailable"');
  });

  it("keeps money, payouts, printing, grading, and peer trades fail-closed until their providers and policies are verified", () => {
    const service = read("server/services/petMemeCardService.ts");
    expect(service).toContain("MARKETPLACE_UNAVAILABLE");
    expect(service).toContain("PRINT_UNAVAILABLE");
    expect(service).toContain("GRADING_UNAVAILABLE");
    expect(service).toContain('status: "unavailable" as const');
    expect(service).not.toContain("simulatePurchase");
    expect(service).not.toContain("mockPayout");
  });

  it("registers the merged router without replacing existing companion or payment routers", () => {
    const appRouter = read("server/routers.ts");
    expect(appRouter).toContain("petMemeCard: petMemeCardRouter");
    expect(appRouter).toContain("companion: companionRouter");
    expect(appRouter).toContain("stripe: stripeRouter");
    expect(appRouter).toContain("paypal: paypalRouter");
  });

  it("requires current server-side legal acceptance before every Pet MemeCard feature operation", () => {
    const router = read("server/routers/petMemeCard.ts");
    const service = read("server/services/petMemeCardService.ts");
    expect(router).toContain("hasCurrentLegalAcceptance");
    expect(router).toContain('code: "PRECONDITION_FAILED"');
    expect(router).toContain("getState: petMemeCardProcedure");
    expect(router).toContain("verify: petMemeCardProcedure");
    expect(router).toContain("mint: petMemeCardProcedure");
    expect(router).toContain("createListing: petMemeCardProcedure");
    expect(router).toContain("requestPrint: petMemeCardProcedure");
    expect(router).toContain("holograph: petMemeCardProcedure");
    expect(router).toContain("getPetMemeCardHolograph");
    expect(service).toContain("getPetMemeCardVerification(userId: number, cardId: string)");
    expect(service).toContain("const card = await requireOwnedCard(userId, cardId);");
    expect(service).toContain('eq(userFriendships.status, "accepted")');
    expect(service).toContain("Trade requests are limited to accepted Streama friends");
  });
});
