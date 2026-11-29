/** PROPRIETARY AND CONFIDENTIAL · MusicStream (Streama) © 2026 Zachary Lafontaine. */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/social.ts"), "utf8");

describe("legacy social friend activity replacement", () => {
  it("uses only accepted friendships and explicit activity records", () => {
    const procedure = source.slice(source.indexOf("getFriendActivity"), source.indexOf("// -------------------------------------------------------------------------\n  // Groups APIs"));
    expect(procedure).toContain('eq(userFriendships.status, "accepted")');
    expect(procedure).toContain("inArray(friendActivities.userId, friendIds)");
    expect(procedure).not.toContain("demoFriends");
  });
});
