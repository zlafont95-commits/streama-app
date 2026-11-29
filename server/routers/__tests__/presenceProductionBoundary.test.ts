/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/presence.ts"), "utf8");
const schema = readFileSync(resolve(process.cwd(), "drizzle/schema.ts"), "utf8");

describe("presence route production boundary", () => {
  it("starts hidden and clears the server heartbeat when visibility is withdrawn", () => {
    expect(schema).toContain('presenceVisibility: mysqlEnum("presenceVisibility", ["hidden", "friends"]).default("hidden").notNull()');
    expect(schema).toContain('lastPresenceAt: timestamp("lastPresenceAt")');
    expect(source).toContain('setVisibility: protectedProcedure.input(z.object({ visibility: z.enum(["hidden", "friends"]) }))');
    expect(source).toContain("lastPresenceAt: null");
  });

  it("records only opted-in authenticated foreground presence and exposes it only to accepted friends", () => {
    expect(source).toContain("heartbeat: protectedProcedure.mutation");
    expect(source).toContain('if (account.visibility !== "friends") return { recorded: false }');
    expect(source).toContain('eq(userFriendships.status, "accepted")');
    expect(source).toContain('eq(users.presenceVisibility, "friends")');
    expect(source).toContain("PRESENCE_FRESHNESS_MS");
    expect(source).not.toContain("setInterval");
    expect(source).not.toContain("lastSeen");
  });

  it("broadcasts only a mutation-free consented presence invalidation after visibility or heartbeat changes", () => {
    expect(source).toContain('realtimeManager.broadcast("presence"');
    expect(source).toContain('data: { source: "consented_presence" }');
    expect(source).toContain("broadcastPresenceInvalidation();");
    expect(source).not.toContain("broadcastPresenceInvalidation(ctx.user");
  });
});
