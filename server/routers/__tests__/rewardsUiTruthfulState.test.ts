import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateAvailableTaskPoints } from "../../../client/src/pages/TasksRewards";

const rewardsLanding = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/RewardsLanding.tsx"), "utf8");

describe("Rewards UI truthful state", () => {
  it("does not count active tasks that have already reached their target", () => {
    const tasks = Object.freeze([
      Object.freeze({ status: "active", currentCount: 3, targetCount: 5, pointsReward: 20 }),
      Object.freeze({ status: "active", currentCount: 5, targetCount: 5, pointsReward: 35 }),
      Object.freeze({ status: "active", currentCount: 6, targetCount: 5, pointsReward: 50 }),
      Object.freeze({ status: "completed", currentCount: 1, targetCount: 5, pointsReward: 70 }),
    ]);

    expect(calculateAvailableTaskPoints(tasks)).toBe(20);
  });

  it("keeps the Rewards landing page aligned with unavailable points transfers", () => {
    expect(rewardsLanding).toContain("Points transfers are unavailable until Streama has a verified, server-enforced transfer policy with recipient consent and anti-fraud controls.");
    expect(rewardsLanding).not.toContain("gifting, and referrals as you stream");
    expect(rewardsLanding).not.toContain("Explore points gifting as part of the community experience.");
    expect(rewardsLanding).not.toContain("points gifting experiences.");
  });
});
