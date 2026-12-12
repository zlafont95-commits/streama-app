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

// @vitest-environment jsdom
import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import CompanionCollectible from "@/pages/CompanionCollectible";
import PetMemeCards from "@/pages/PetMemeCards";

const mocks = vi.hoisted(() => ({
  petMemeCardState: { data: null as any, error: undefined as any, isLoading: false },
  readinessState: { data: null as any },
  collectibleState: { data: null as any, error: undefined as any, isLoading: false },
}));

vi.mock("@/lib/trpc", () => {
  const mutation = () => ({ mutate: vi.fn(), isPending: false });
  return {
    trpc: {
      useUtils: () => ({
        petMemeCard: { getState: { invalidate: vi.fn() } },
        companion: { collectibleState: { invalidate: vi.fn() } },
      }),
      petMemeCard: {
        getState: { useQuery: () => mocks.petMemeCardState },
        readiness: { useQuery: () => mocks.readinessState },
        mint: { useMutation: mutation },
        createCaption: { useMutation: mutation },
        createListing: { useMutation: mutation },
        requestPrint: { useMutation: mutation },
        requestGrading: { useMutation: mutation },
        createTrade: { useMutation: mutation },
        verify: { useQuery: () => ({ data: undefined }) },
        holograph: { useQuery: () => ({ data: undefined }) },
      },
      companion: {
        collectibleState: { useQuery: () => mocks.collectibleState },
        approveCollectible: { useMutation: mutation },
        revokeCollectibleApproval: { useMutation: mutation },
      },
    },
  };
});

vi.mock("@/components/PetNftProductPaths", () => ({ default: () => null }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn(), message: vi.fn() } }));

const companion = {
  id: 17,
  userId: 42,
  displayName: "Pixel",
  petType: "fox",
  level: 20,
  evolution: "Legend",
  appearance: null,
};

const card = {
  id: "card-1",
  rarity: "Legend",
  serialNumber: "STRM-2026-1-ABC123",
  generation: 1,
  condition: "mint",
  provenanceStatus: "verified",
};

function setPetMemeCardState(options: { hasCompanion?: boolean; approved?: boolean; hasCard?: boolean } = {}) {
  const { hasCompanion = true, approved = false, hasCard = false } = options;
  mocks.petMemeCardState = {
    data: {
      companion: hasCompanion ? companion : null,
      cards: hasCard ? [card] : [],
      collectibleApproved: approved,
      marketplace: { reason: "Provider activation remains unavailable." },
    },
    error: undefined,
    isLoading: false,
  };
}

function renderAt(path: string, page: React.ReactNode) {
  const location = memoryLocation({ path });
  return render(<Router hook={location.hook}>{page}</Router>);
}

function setCollectibleState(options: { ownerId: number; approved?: boolean }) {
  const approved = options.approved ?? true;
  mocks.collectibleState = {
    data: {
      companion,
      collectible: { ownerId: options.ownerId, status: approved ? "approved" : "eligible", metadataFingerprint: "abc123" },
      eligible: true,
      requiredLevel: 20,
      reason: "Legend companions may prepare an owner-approved collectible record.",
    },
    error: undefined,
    isLoading: false,
  };
}

beforeEach(() => {
  setPetMemeCardState({ hasCompanion: false, approved: false, hasCard: false });
  mocks.readinessState = { data: null };
  setCollectibleState({ ownerId: companion.userId });
});

afterEach(() => cleanup());

describe("Collectible readiness reachability", () => {
  it.each([
    ["no companion", { hasCompanion: false, approved: false, hasCard: false }],
    ["companion with no card and no approval", { hasCompanion: true, approved: false, hasCard: false }],
    ["approved readiness before card creation", { hasCompanion: true, approved: true, hasCard: false }],
    ["approved readiness after card creation", { hasCompanion: true, approved: true, hasCard: true }],
    ["revoked readiness after card creation", { hasCompanion: true, approved: false, hasCard: true }],
  ] as const)("keeps the readiness destination visible for %s", (_state, options) => {
    setPetMemeCardState(options);
    renderAt("/memecards", <PetMemeCards />);

    const link = screen.getByRole("link", { name: "Collectible readiness" });
    expect(link.getAttribute("href")).toBe("/companion/collectible");
  });

  it("shows the readiness link only on Collection after the authenticated card state loads", () => {
    setPetMemeCardState({ hasCompanion: true, approved: true, hasCard: true });
    renderAt("/memecards/market", <PetMemeCards />);
    expect(screen.queryByRole("link", { name: "Collectible readiness" })).toBeNull();
  });

  it("does not expose Collection actions while the protected card state is loading or unavailable", () => {
    mocks.petMemeCardState = { data: null, error: undefined, isLoading: true };
    const loading = renderAt("/memecards", <PetMemeCards />);
    expect(screen.queryByRole("link", { name: "Collectible readiness" })).toBeNull();
    loading.unmount();

    mocks.petMemeCardState = { data: null, error: new Error("Not authenticated"), isLoading: false };
    renderAt("/memecards", <PetMemeCards />);
    expect(screen.queryByRole("link", { name: "Collectible readiness" })).toBeNull();
  });

  it("offers revoke only to the owner of the companion collectible record", () => {
    setCollectibleState({ ownerId: companion.userId, approved: true });
    const ownerView = renderAt("/companion/collectible", <CompanionCollectible />);
    expect(screen.getByRole("button", { name: "Revoke metadata approval" })).toBeTruthy();
    ownerView.unmount();

    setCollectibleState({ ownerId: companion.userId + 1, approved: true });
    renderAt("/companion/collectible", <CompanionCollectible />);
    expect(screen.queryByRole("button", { name: "Revoke metadata approval" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Approve metadata readiness" })).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("cannot be changed here");
  });

  it("requires explicit checkbox consent before enabling approval", async () => {
    const user = userEvent.setup();
    mocks.collectibleState = {
      data: {
        companion,
        collectible: null,
        eligible: true,
        requiredLevel: 20,
        reason: "Legend companions may prepare an owner-approved collectible record.",
      },
      error: undefined,
      isLoading: false,
    };
    renderAt("/companion/collectible", <CompanionCollectible />);

    const approveButton = screen.getByRole("button", { name: "Approve metadata readiness" });
    expect((approveButton as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole("checkbox"));
    expect((approveButton as HTMLButtonElement).disabled).toBe(false);
  });
});
