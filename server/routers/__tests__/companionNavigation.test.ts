import { describe, expect, it } from "vitest";
import {
  COMPANION_NAVIGATION_DESTINATIONS,
  COMPANION_ROUTE_CATEGORIES,
  COMPANION_SKILL_BY_TYPE,
  COMPANION_TYPES,
  getActiveCompanionSkill,
} from "../../../shared/companion";

describe("companion navigation contract", () => {
  it("gives every pet exactly one distinct persisted signature skill", () => {
    expect(COMPANION_TYPES.map(type => COMPANION_SKILL_BY_TYPE[type])).toEqual([
      "discovery_sense",
      "queue_flow",
      "party_pulse",
      "social_harmony",
      "echo_memory",
    ]);
  });

  it("maps guidance only to known internal Streama destinations", () => {
    for (const category of COMPANION_ROUTE_CATEGORIES) {
      const destination = COMPANION_NAVIGATION_DESTINATIONS[category];
      expect(destination.path).toMatch(/^\/(?!\/)/);
      expect(destination.path).not.toContain("://");
      expect(destination.label.trim().length).toBeGreaterThan(0);
    }
  });

  it("selects the active pet's signature skill independently of persisted skill ordering", () => {
    const skills = [
      { skill: "echo_memory", level: 4 },
      { skill: "queue_flow", level: 9 },
      { skill: "discovery_sense", level: 2 },
    ];

    expect(getActiveCompanionSkill("rhythmix", skills)).toEqual({ skill: "queue_flow", level: 9 });
    expect(getActiveCompanionSkill("lumina", skills)).toEqual({ skill: "discovery_sense", level: 2 });
    expect(getActiveCompanionSkill("sonicwing", skills)).toBeUndefined();
  });
});
