import { describe, expect, it } from "vitest";
import { canUseFeature, getPlanSummary } from "./featureGating";

describe("feature gating", () => {
  it("keeps core narration available on the free plan", () => {
    expect(canUseFeature("free", "audioGeneration")).toBe(true);
    expect(canUseFeature("free", "customVoices")).toBe(false);
  });

  it("opens premium limits and features for premium users", () => {
    const summary = getPlanSummary("premium");
    expect(summary.features.customVoices).toBe(true);
    expect(summary.limits.offlineBooks).toBeGreaterThan(1);
  });
});
