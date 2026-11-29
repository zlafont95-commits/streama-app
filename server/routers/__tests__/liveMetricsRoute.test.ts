import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/LiveMetrics.tsx"), "utf8");

describe("Live Metrics route", () => {
  it("uses existing authenticated analytics procedures rather than a nonexistent or simulated metrics source", () => {
    expect(source).toContain("trpc.analytics.getAnalytics.useQuery");
    expect(source).toContain("trpc.analytics.getEngagementTrends.useQuery");
    expect(source).toContain("trpc.analytics.getPointsBreakdown.useQuery");
    expect(source).not.toContain("getLiveMetrics");
    expect(source).not.toContain("Using mock data");
  });

  it("includes loading, error, persisted-empty, and authenticated-data states", () => {
    expect(source).toContain("aria-busy=\"true\"");
    expect(source).toContain("Live metrics are unavailable");
    expect(source).toContain("No points transactions have been recorded yet.");
    expect(source).not.toContain("via.placeholder.com");
  });
});
