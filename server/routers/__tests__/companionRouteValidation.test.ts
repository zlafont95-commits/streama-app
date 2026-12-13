import { beforeEach, describe, expect, it, vi } from "vitest";
import { COMPANION_ROUTE_CATEGORIES } from "../../../shared/companion";

const mocks = vi.hoisted(() => ({
  recordInteraction: vi.fn(),
  getSkillGuidance: vi.fn(),
}));

vi.mock("../../services/companionService", () => ({
  getCompanionReply: vi.fn(),
  getCompanionSkillGuidance: mocks.getSkillGuidance,
  getCompanionState: vi.fn(),
  recordCompanionInteraction: mocks.recordInteraction,
  selectCompanion: vi.fn(),
  setCompanionRoaming: vi.fn(),
  updateCompanionProfile: vi.fn(),
}));

vi.mock("../../services/companionCollectibleService", () => ({
  approveCompanionCollectible: vi.fn(),
  getCompanionCollectibleState: vi.fn(),
  revokeCompanionCollectibleApproval: vi.fn(),
}));

import { companionRouter } from "../companion";

const caller = () => companionRouter.createCaller({ user: { id: 42 } } as never);

describe("companion route-category validation", () => {
  beforeEach(() => {
    mocks.recordInteraction.mockReset();
    mocks.getSkillGuidance.mockReset();
  });

  it("accepts only the fixed safe categories on companion interactions", () => {
    const input = companionRouter._def.procedures.interact._def.inputs[0];
    expect(() => input.parse({ interactionType: "pet" })).not.toThrow();
    for (const route of COMPANION_ROUTE_CATEGORIES) {
      expect(() => input.parse({ interactionType: "pet", route })).not.toThrow();
    }
  });

  it.each([
    "/playlists/private-list-id?token=secret",
    "https://untrusted.example/route",
    "not-a-route-category",
  ])("rejects arbitrary route string %s before service or AI handling", async route => {
    await expect(caller().interact({ interactionType: "pet", route } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.recordInteraction).not.toHaveBeenCalled();

    await expect(caller().guide({ routeCategory: route } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(mocks.getSkillGuidance).not.toHaveBeenCalled();
  });
});
