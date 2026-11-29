/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/PointsDashboard.tsx"), "utf8");

describe("Points Dashboard realtime production boundary", () => {
  it("refreshes persisted points queries after a private mutation-only points event", () => {
    expect(source).toContain("useRealtimeSubscription({ channels: [], onUpdate: refreshPoints })");
    expect(source).toContain("update.type === 'points'");
    expect(source).toContain("utils.engagement.getUserPoints.invalidate()");
    expect(source).toContain("utils.engagement.getPointsTransactions.invalidate()");
    expect(source).toContain("Live private points updates connected");
  });

  it("does not establish browser-local points balances or transaction records", () => {
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("mockPoints");
    expect(source).not.toContain("setPointBalance");
  });
});
