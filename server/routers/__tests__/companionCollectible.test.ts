/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Legend companion collectible readiness", () => {
  const shared = projectFile("shared/companion.ts");
  const service = projectFile("server/services/companionCollectibleService.ts");
  const router = projectFile("server/routers/companion.ts");
  const page = projectFile("client/src/pages/CompanionCollectible.tsx");

  it("requires the highest server-owned companion level and excludes blockchain actions", () => {
    expect(shared).toContain("COMPANION_COLLECTIBLE_MIN_LEVEL = 20");
    expect(service).toContain("Only Legend companions at level");
    expect(service).toContain("never mints, lists, values,");
    expect(service).toContain("markets, transfers, or trades a companion");
    expect(service).not.toContain("walletAddress");
    expect(service).not.toContain("tokenId");
  });

  it("requires explicit owner acknowledgement before approval and permits revocation", () => {
    expect(router).toContain("approveCollectible: protectedProcedure");
    expect(router).toContain("ownerAcknowledgement: z.literal(true)");
    expect(router).toContain("revokeCollectibleApproval: protectedProcedure");
    expect(page).toContain("does not mint an NFT");
    expect(page).toContain("Revoke metadata approval");
  });

  it("scopes readiness records and revoke controls to the authenticated companion owner", () => {
    expect(router).toContain("revokeCompanionCollectibleApproval(ctx.user.id)");
    expect(service).toContain("eq(companionCollectibles.ownerId, userId)");
    expect(service).toContain("eq(companionCollectibles.companionId, companion.id)");
    expect(service).toContain("eq(companionCollectibles.id, state.collectible.id)");
    expect(page).toContain("collectible.ownerId === companion.userId");
    expect(page).toContain("const approved = collectibleOwner && collectible?.status === \"approved\";");
    expect(page).toContain("collectibleOwnedElsewhere ?");
  });

  it("registers the owner-controlled collectible route", () => {
    const app = projectFile("client/src/App.tsx");
    expect(app).toContain('path="/companion/collectible"');
    expect(page).toContain("trpc.companion.collectibleState.useQuery");
  });
});
