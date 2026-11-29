/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const card = readFileSync(resolve(process.cwd(), "client/src/components/UserCard.tsx"), "utf8");
const friendSync = readFileSync(resolve(process.cwd(), "client/src/pages/FriendSync.tsx"), "utf8");

describe("user card production boundary", () => {
  it("renders only provided persisted member fields and optional actions", () => {
    expect(card).toContain("member: StreamaUserCardMember");
    expect(card).toContain("member.name?.trim()");
    expect(card).toContain("member.avatarUrl");
    expect(card).toContain("action?: ReactNode");
    expect(card).not.toContain("Math.random");
    expect(card).not.toContain("mockUser");
  });

  it("is used for eligible persisted member suggestions with authenticated follow and friend-request actions", () => {
    expect(friendSync).toContain('import UserCard from "@/components/UserCard"');
    expect(friendSync).toContain("<UserCard key={person.id} member={person}");
    expect(friendSync).toContain("follow.mutate({ userId: person.id })");
    expect(friendSync).toContain("request.mutate({ recipientId: person.id })");
  });
});
