/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("live Active Users route", () => {
  const router = read("server/routers/users.ts");
  const presenceRouter = read("server/routers/presence.ts");
  const page = read("client/src/pages/ActiveUsers.tsx");

  it("keeps the legacy account route unavailable while the dedicated presence route requires consented friendship visibility", () => {
    const activeUsersBlock = router.slice(router.indexOf("getActiveUsers: protectedProcedure"), router.indexOf("setUserOnline:"));
    expect(activeUsersBlock).toContain("getActiveUsers: protectedProcedure");
    expect(activeUsersBlock).not.toContain("email:");
    expect(activeUsersBlock).toContain("Account presence is unavailable");
    expect(presenceRouter).toContain("setVisibility: protectedProcedure");
    expect(presenceRouter).toContain("listVisibleFriends: protectedProcedure");
    expect(presenceRouter).toContain('eq(userFriendships.status, "accepted")');
  });

  it("renders server-confirmed opted-in friend cards rather than mock cards", () => {
    expect(page).toContain("trpc.presence.listVisibleFriends.useQuery");
    expect(page).toContain("trpc.presence.setVisibility.useMutation");
    expect(page).toContain("Friends who chose to appear online");
    expect(page).not.toContain("trpc.users.getActiveUsers.useQuery");
    expect(page).not.toContain("via.placeholder.com");
  });
});
