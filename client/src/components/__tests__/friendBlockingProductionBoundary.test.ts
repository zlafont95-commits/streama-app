/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/FriendSync.tsx"), "utf8");

describe("friend blocking production boundary", () => {
  it("uses persisted router queries and mutations rather than browser-local block state", () => {
    expect(source).toContain("trpc.friendActivity.listBlocked.useQuery()");
    expect(source).toContain("trpc.friendActivity.blockUser.useMutation");
    expect(source).toContain("trpc.friendActivity.unblockUser.useMutation");
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("mockBlockedUsers");
  });

  it("states that blocks are self-only and does not disclose a public social graph", () => {
    expect(source).toContain("Only you can view or reverse your blocks.");
    expect(source).not.toContain("blockedUserCount");
  });
});
