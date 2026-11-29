import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { completeBreedingSession, resolveBattle } from "../../services/companionMultiplayerService";

const policy = readFileSync("COMPANION_MULTIPLAYER_OUTCOME_POLICY_DRAFT.md", "utf8");

const battleId = "00000000-0000-4000-8000-000000000001";
const sessionId = "00000000-0000-4000-8000-000000000002";

describe("Companion multiplayer outcome policy boundary", () => {
  it("keeps the policy explicitly non-activating", () => {
    expect(policy).toContain("> **Status: proposal only.**");
    expect(policy).toContain("does not activate battle resolution");
    expect(policy).toContain("the current unavailable errors are the correct production behavior");
  });

  it("keeps battle resolution fail-closed without a database call", async () => {
    await expect(resolveBattle(1, battleId)).rejects.toThrow(
      "Companion battle resolution is unavailable until Streama implements an atomic, transaction-safe outcome transition.",
    );
  });

  it("keeps breeding completion fail-closed without a database call", async () => {
    await expect(completeBreedingSession(1, sessionId)).rejects.toThrow(
      "Companion breeding completion is unavailable until Streama implements an atomic, transaction-safe lineage and offspring transition.",
    );
  });
});
