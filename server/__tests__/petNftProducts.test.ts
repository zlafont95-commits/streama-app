/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama), a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - Use is limited to an authorized Streama build, deployment, validation, or
 *   internal review workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This source does not authorize external provider, payment, NFT, wallet,
 *   marketplace, deployment, or gameplay-outcome activation beyond its own
 *   explicitly fail-closed contracts.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PET_NFT_PRODUCTS } from "../../shared/petNft";
import { COMPANION_COLLECTIBLE_MIN_LEVEL } from "../../shared/companion";
import PetNftProductPaths from "../../client/src/components/PetNftProductPaths";

const [snapshot, livePet] = PET_NFT_PRODUCTS;

describe("separate gated pet NFT products", () => {
  it("uses distinct product kinds and enables no transaction or account-access transfer", () => {
    expect(PET_NFT_PRODUCTS.map(product => product.kind)).toEqual(["snapshot_card", "live_pet_ownership"]);
    PET_NFT_PRODUCTS.forEach(product => {
      expect(product.available).toBe(false);
      expect(product.transactionsEnabled).toBe(false);
      expect(product.accountAccessTransferred).toBe(false);
    });
  });

  it("reuses only snapshot readiness and leaves live-pet eligibility undecided", () => {
    expect(snapshot.readinessMinimumLevel).toBe(COMPANION_COLLECTIBLE_MIN_LEVEL);
    expect(livePet.readinessMinimumLevel).toBeNull();
    expect(snapshot.intendedBehavior).toContain("retains gameplay and progression control");
    expect(livePet.intendedBehavior).toContain("would not transfer a Streama account");
  });

  it("keeps every live-pet lifecycle and reconciliation decision unresolved", () => {
    const gates = livePet.unresolvedGates.join(" ").toLowerCase();
    ["progression", "resale/transfer reconciliation", "recovery", "bans", "pet death", "shutdown"].forEach(gate => expect(gates).toContain(gate));
    expect(snapshot.unresolvedGates).not.toContain("Pet death and permanence rules");
  });

  it("renders separate disclosures and six disabled actions without forms or wallet links", () => {
    const html = renderToStaticMarkup(React.createElement(PetNftProductPaths));
    expect(html).toContain('data-nft-kind="snapshot_card"');
    expect(html).toContain('data-nft-kind="live_pet_ownership"');
    expect(html.match(/disabled=""/g)).toHaveLength(6);
    expect(html).toContain("Live-pet minimum level: not approved");
    expect(html).toContain("NFT ownership does not grant copyright");
    expect(html).not.toContain("<form");
    expect(html).not.toContain("href=");
  });
});
