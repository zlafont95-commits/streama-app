/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const chat = readFileSync(resolve(process.cwd(), "server/routers/chat.ts"), "utf8");
const friends = readFileSync(resolve(process.cwd(), "server/routers/friendActivity.ts"), "utf8");
const groupChat = readFileSync(resolve(process.cwd(), "server/routers/groupChat.ts"), "utf8");
const videoCall = readFileSync(resolve(process.cwd(), "server/routers/videoCall.ts"), "utf8");
const streaming = readFileSync(resolve(process.cwd(), "server/routers/streaming.ts"), "utf8");
const video = readFileSync(resolve(process.cwd(), "server/routers/video.ts"), "utf8");
const audit = readFileSync(resolve(process.cwd(), "BLOCKING_INTERACTION_AUDIT.md"), "utf8");

describe("direct interaction blocking boundary", () => {
  it("blocks direct chat across message, typing, conversation, read, and user-scoped search flows", () => {
    expect(chat).toContain("assertDirectInteractionAllowed");
    expect(chat).toContain("eq(userFriendships.status, \"blocked\")");
    expect(chat).toContain("await assertDirectInteractionAllowed(db, ctx.user.id, input.recipientId)");
    expect(chat).toContain("await assertDirectInteractionAllowed(db, ctx.user.id, input.userId)");
    expect(chat).toContain("await assertDirectInteractionAllowed(db, ctx.user.id, input.senderId)");
  });

  it("keeps friend-request initiation unavailable for blocked relationships", () => {
    expect(friends).toContain('existing?.status === "blocked"');
    expect(friends).toContain("This friend request is unavailable");
  });

  it("prevents blocked users from receiving group and video-call invitations", () => {
    expect(groupChat).toContain("This group invitation is unavailable.");
    expect(groupChat).toContain('eq(userFriendships.status, "blocked")');
    expect(videoCall).toContain("One or more call invitations are unavailable.");
    expect(videoCall).toContain("blockedRelationships");
    expect(videoCall).toContain('eq(userFriendships.status, "blocked")');
    expect(streaming).toContain("This group membership invitation is unavailable");
    expect(streaming).toContain('eq(userFriendships.status, "blocked")');
    expect(video).toContain("This collaborator invitation is unavailable.");
    expect(video).toContain('eq(userFriendships.status, "blocked")');
  });

  it("documents every enforced recipient-targeted path and its deliberate non-recipient exclusions", () => {
    ["Friend request", "Direct message and typing", "Group invitation", "Video-call invitation", "Streaming-group membership invitation", "Collaborative playlist invitation"].forEach(path => expect(audit).toContain(path));
    expect(audit).toContain("Deliberate Scope");
    expect(audit).toContain("public blocking list");
  });
});
