/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const router = readFileSync(resolve(root, "server/routers/userProfile.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/Profile.tsx"), "utf8");

describe("profile realtime production boundary", () => {
  it("emits only a private mutation marker after committed self-owned profile changes", () => {
    expect(router).toContain("realtimeManager.sendToUser(String(userId)");
    expect(router).toContain('type: "profile"');
    expect(router).toContain('data: { source: "self_profile" }');
    expect(router).not.toContain("data: { profile:");
  });

  it("refreshes the authenticated Profile query from private events without polling", () => {
    expect(page).toContain("useRealtimeSubscription({ channels: [], onUpdate: refreshProfile })");
    expect(page).toContain("utils.userProfile.getMyProfile.invalidate()");
    expect(page).not.toContain("refetchInterval");
  });
});
