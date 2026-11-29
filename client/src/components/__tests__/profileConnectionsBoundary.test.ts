/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const profile = readFileSync(resolve(process.cwd(), "client/src/pages/Profile.tsx"), "utf8");
const friendships = readFileSync(resolve(process.cwd(), "server/routers/friendActivity.ts"), "utf8");

describe("profile connections boundary", () => {
  it("renders only the authenticated account’s accepted connection query", () => {
    expect(profile).toContain("trpc.friendActivity.listFriends.useQuery()");
    expect(profile).toContain("Only accepted connections from your own account");
    expect(profile).toContain("connections.data.map");
  });

  it("keeps the server query restricted to accepted friendships involving the authenticated account", () => {
    expect(friendships).toContain('eq(userFriendships.status, "accepted")');
    expect(friendships).toContain("eq(userFriendships.requesterId, userId)");
    expect(friendships).toContain("eq(userFriendships.recipientId, userId)");
    expect(profile).not.toContain("followerCount");
    expect(profile).not.toContain("followingCount");
  });
});
