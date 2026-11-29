import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const source = readFileSync("server/services/companionMultiplayerService.ts", "utf8");

describe("Companion multiplayer atomic boundary", () => {
  it("does not resolve battle or breeding outcomes until transactional transitions are implemented", () => {
    expect(source).toContain("Companion battle resolution is unavailable until Streama implements an atomic, transaction-safe outcome transition.");
    expect(source).toContain("Companion breeding completion is unavailable until Streama implements an atomic, transaction-safe lineage and offspring transition.");
    expect(source).not.toContain('set({ status: "resolved", winnerUserId');
    expect(source).not.toContain('set({ status: "completed", lineageId');
  });
});
