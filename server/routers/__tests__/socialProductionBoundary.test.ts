/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/social.ts"), "utf8");

describe("social route production boundary", () => {
  it("retains only accepted-friend activity obtained from persisted records", () => {
    expect(source).toContain("eq(userFriendships.status, \"accepted\")");
    expect(source).toContain("from(friendActivities)");
    expect(source).toContain("inArray(friendActivities.userId, friendIds)");
  });

  it("does not retain fabricated social relationships, groups, shares, or statistics", () => {
    ["demoFriends", "demoFriendRequests", "demoGroups", "demoShares", "sendFriendRequest:", "createGroup:", "shareContent:", "getSocialStats:"].forEach(marker => expect(source).not.toContain(marker));
  });

  it("states the authorization and moderation prerequisites", () => {
    expect(source).toContain("persisted authorized social models and moderation");
    expect(source).toContain("available: false");
  });
});
