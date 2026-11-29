/**
 * PROPRIETARY AND CONFIDENTIAL
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("live metrics realtime boundary", () => {
  it("refreshes persisted account metrics from private mutation-only events without polling", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/LiveMetrics.tsx"), "utf8");
    expect(source).toContain('update.type !== "points" && update.type !== "payment"');
    expect(source).toContain("utils.analytics.getAnalytics.invalidate()");
    expect(source).toContain("useRealtimeSubscription({ channels: [], onUpdate: refreshMetrics })");
    expect(source).not.toContain("refetchInterval");
  });
});
