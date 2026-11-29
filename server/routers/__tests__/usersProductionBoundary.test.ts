/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const usersRouter = readFileSync(resolve(process.cwd(), "server/routers/users.ts"), "utf8");
const presenceRouter = readFileSync(resolve(process.cwd(), "server/routers/presence.ts"), "utf8");

describe("users route production boundaries", () => {
  it("keeps the legacy account router unavailable while the dedicated route requires user-controlled friends-only visibility", () => {
    expect(usersRouter).toContain("Account presence is unavailable");
    expect(usersRouter).toContain("users: []");
    expect(usersRouter).not.toContain("const active = await getActiveUsers()");
    expect(presenceRouter).toContain('z.enum(["hidden", "friends"])');
    expect(presenceRouter).toContain('eq(userFriendships.status, "accepted")');
  });

  it("keeps active-user, video-chat, and video-invite interfaces aligned with the consented-contact boundary", () => {
    const activeUsersPage = readFileSync(resolve(process.cwd(), "client/src/pages/ActiveUsers.tsx"), "utf8");
    const videoChatPage = readFileSync(resolve(process.cwd(), "client/src/pages/VideoChat.tsx"), "utf8");
    const videoInvitesPage = readFileSync(resolve(process.cwd(), "client/src/pages/VideoInvites.tsx"), "utf8");
    expect(activeUsersPage).toContain("trpc.presence.listVisibleFriends.useQuery");
    expect(activeUsersPage).toContain("trpc.presence.setVisibility.useMutation");
    expect(videoChatPage).toContain("trpc.videoCall.eligibleContacts.useQuery()");
    expect(videoChatPage).toContain("Only accepted Streama friends are eligible.");
    expect(videoChatPage).not.toContain("trpc.users.getActiveUsers.useQuery");
    expect(videoInvitesPage).toContain("New invitations are unavailable");
    expect(videoInvitesPage).not.toContain("trpc.users.getActiveUsers.useQuery");
  });

  it("does not retain direct payment record creation in the account router", () => expect(usersRouter).not.toContain("createPayment"));

  it("records video-invite points spending as a negative ledger amount", () => {
    expect(usersRouter).toContain("amount: -pricingOption.pointsCost");
    expect(usersRouter).toContain("type: \"spent\"");
  });

  it("restricts video-invite pricing management to administrators", () => expect(usersRouter).toContain("createVideoInvitePricing: adminProcedure"));

  it("keeps card invite checkout explicitly unavailable pending verified provider checkout", () => expect(usersRouter).toContain("Card video-invite checkout is not enabled"));
});
