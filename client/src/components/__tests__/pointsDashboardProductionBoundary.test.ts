/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/PointsDashboard.tsx"), "utf8");

describe("points dashboard production boundary", () => {
  it("uses only persisted account balance and private transaction procedures", () => {
    expect(source).toContain("trpc.engagement.getUserPoints.useQuery()");
    expect(source).toContain("trpc.engagement.getPointsTransactions.useQuery");
    expect(source).not.toContain("realtimeContent.getUserStats");
    expect(source).not.toContain("realtimeContent.getLeaderboard");
  });

  it("does not retain browser-side rewards, rankings, animations, or suppressed type checks", () => {
    ["@ts-nocheck", "useRealtimeSubscriptions", "leaderboardRank", "handleRedeemReward", "toast.success", "pointsGained"].forEach(marker => expect(source).not.toContain(marker));
    expect(source).toContain("Public rankings remain unavailable");
    expect(source).toContain("verified server-side event or fulfillment systems");
  });
});
