/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const layout = readFileSync(resolve(process.cwd(), "client/src/components/YouTubeLayout.tsx"), "utf8");
const page = readFileSync(resolve(process.cwd(), "client/src/pages/ActiveUsers.tsx"), "utf8");

describe("presence UI production boundary", () => {
  it("records presence only on authenticated foreground events without an in-process timer", () => {
    expect(layout).toContain("trpc.presence.getSettings.useQuery");
    expect(layout).toContain("trpc.presence.heartbeat.useMutation");
    expect(layout).toContain("window.addEventListener('focus', recordForegroundPresence)");
    expect(layout).toContain("document.addEventListener('visibilitychange', handleVisibilityChange)");
    expect(layout).not.toContain("setInterval");
  });

  it("renders only server-confirmed opted-in friends and lets the account withdraw consent", () => {
    expect(page).toContain("trpc.presence.listVisibleFriends.useQuery");
    expect(page).toContain("trpc.presence.setVisibility.useMutation");
    expect(page).toContain('visibility: "hidden"');
    expect(page).toContain("generated accounts or inferred activity");
    expect(page).not.toContain("mockActiveUsers");
    expect(page).toContain("does not show pages, media, location, devices, or last-seen timestamps");
  });

  it("refreshes the friend-only server query from an authenticated presence-channel invalidation without client presence records", () => {
    expect(page).toContain('useRealtimeSubscription({ channels: ["presence"], onUpdate: refreshVisibleFriends })');
    expect(page).toContain("utils.presence.listVisibleFriends.invalidate()");
    expect(page).toContain("Live presence updates connected");
    expect(page).not.toContain("setActiveFriends");
  });
});
