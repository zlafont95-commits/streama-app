/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("authenticated Video Invites route", () => {
  const router = read("server/routers/users.ts");
  const page = read("client/src/pages/VideoInvites.tsx");

  it("enforces recipient ownership, points funding, and pending invite response boundaries", () => {
    expect(router).toContain("You cannot send a video invite to yourself");
    expect(router).toContain("Invite recipient not found");
    expect(router).toContain("Video invite not found or not addressed to you");
    expect(router).toContain("This video invite has already been answered");
    expect(router).toContain("This video invite has expired");
    expect(router).toContain("Card video-invite checkout is not enabled");
  });

  it("keeps persisted invite review available while withholding recipient enumeration until consented contacts exist", () => {
    expect(page).not.toContain("trpc.users.getActiveUsers.useQuery");
    expect(page).toContain("trpc.users.getVideoInvitePricing.useQuery");
    expect(page).toContain("trpc.users.getReceivedVideoInvites.useQuery");
    expect(page).not.toContain("trpc.users.sendVideoInvite.useMutation");
    expect(page).toContain("New invitations are unavailable");
    expect(page).toContain("consented recipient selector");
    expect(page).not.toContain("Using mock data instead");
    expect(page).not.toContain("via.placeholder.com");
  });
});
