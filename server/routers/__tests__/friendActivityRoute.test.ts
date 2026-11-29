/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("explicit friendship and shared activity safeguards", () => {
  const schema = read("drizzle/schema.ts");
  const router = read("server/routers/friendActivity.ts");
  const page = read("client/src/pages/FriendSync.tsx");
  const websocket = read("server/websocket/wsServer.ts");
  const layout = read("client/src/components/YouTubeLayout.tsx");

  it("requires a directionally unique friendship request and accepted status", () => {
    expect(schema).toContain('mysqlTable("user_friendships"');
    expect(schema).toContain('uniqueIndex("friendship_direction_uq")');
    expect(router).toContain('eq(userFriendships.status, "accepted")');
  });

  it("never auto-copies private listening history into friend activity", () => {
    expect(router).toContain("shareWithAcceptedFriends: z.literal(true)");
    expect(router).not.toContain("listeningHistory");
    expect(page).toContain("Private listening remains private");
  });

  it("limits activity retrieval to accepted friend IDs", () => {
    expect(router).toContain("acceptedFriendIds");
    expect(router).toContain("inArray(friendActivities.userId, ids)");
    expect(page).toContain("trpc.friendActivity.listActivity.useQuery");
  });

  it("never generates fallback social names when a persisted account name is absent", () => {
    expect(router).toContain("isNotNull(users.name)");
    expect(router).not.toContain('name: person.name || "Streama member"');
  });

  it("persists self-only blocks and unblocks with the authenticated blocker", () => {
    expect(router).toContain("blockUser:");
    expect(router).toContain("blockedByUserId: ctx.user.id");
    expect(router).toContain("eq(userFriendships.blockedByUserId, ctx.user.id)");
    expect(router).toContain("listBlocked:");
    expect(router).toContain("You cannot block yourself");
  });

  it("persists directional follows with a unique relation, self-follow rejection, and a self-only list", () => {
    expect(schema).toContain('mysqlTable("user_follows"');
    expect(schema).toContain('uniqueIndex("user_follow_unique_uq")');
    expect(schema).toContain("followingId");
    expect(router).toContain("followUser:");
    expect(router).toContain("unfollowUser:");
    expect(router).toContain("listFollowing:");
    expect(router).toContain("You cannot follow yourself");
    expect(router).toContain("eq(userFollows.followerId, ctx.user.id)");
  });

  it("rejects follows across a block and removes both directional follows when blocking", () => {
    expect(router).toContain('eq(userFriendships.status, "blocked")');
    expect(router).toContain("This follow action is unavailable");
    expect(router).toContain("await db.delete(userFollows).where(or(");
  });

  it("uses authenticated tRPC queries and mutations for following controls without local social state", () => {
    expect(page).toContain("trpc.friendActivity.listFollowing.useQuery");
    expect(page).toContain("trpc.friendActivity.followUser.useMutation");
    expect(page).toContain("trpc.friendActivity.unfollowUser.useMutation");
    expect(page).toContain("Only you can view or change this list.");
    expect(page).not.toContain("localStorage");
  });

  it("derives member suggestions only from persisted eligible accounts", () => {
    expect(router).toContain("listSuggestedPeople:");
    expect(router).toContain("person.id !== ctx.user.id");
    expect(router).toContain("!followingIds.has(person.id)");
    expect(router).toContain("!blockedIds.has(person.id)");
    expect(page).toContain("trpc.friendActivity.listSuggestedPeople.useQuery");
    expect(page).toContain("Members you already follow or block are excluded.");
  });

  it("delivers mutation-only request invalidations to authenticated requester and recipient connections", () => {
    expect(router).toContain("realtimeManager.sendToUser");
    expect(router).toContain('data: { source: "friendship" }');
    expect(router).toContain("sendFriendshipInvalidation(ctx.user.id, input.recipientId)");
    expect(router).toContain("sendFriendshipInvalidation(request.requesterId, request.recipientId)");
    expect(websocket).toContain('realtimeManager.on("user-message", realtimeUserRelay)');
    expect(websocket).toContain("broadcastToUser(userId, event.message)");
    expect(page).toContain('useRealtimeSubscription({ channels: [], onUpdate: onRealtimeFriendshipUpdate })');
    expect(page).toContain("utils.friendActivity.listIncoming.invalidate()");
    expect(page).toContain("Live private friend updates connected");
    expect(router).not.toContain("sendFriendshipInvalidation(input.recipientId, input.title)");
  });

  it("delivers explicit shared-activity invalidations only to accepted friends and refreshes the persisted activity query", () => {
    expect(router).toContain("shareWithAcceptedFriends: z.literal(true)");
    expect(router).toContain("const { ids } = await acceptedFriendIds(ctx.user.id)");
    expect(router).toContain('type: "friend_activity", action: "created", data: { source: "explicit_friend_activity" }');
    expect(router).not.toContain("data: { title:");
    expect(page).toContain('if (update.type === "friend_activity") void utils.friendActivity.listActivity.invalidate()');
    expect(page).not.toContain("refetchInterval: 10_000");
    expect(page).toContain("Live private friend updates connected");
  });

  it("records friend-request notifications on the server and refreshes the authenticated unread badge without relationship data", () => {
    expect(router).toContain("await db.insert(notifications).values");
    expect(router).toContain('type: "friend_request"');
    expect(router).toContain('message: "You have a pending Streama friend request."');
    expect(router).toContain('data: { source: "friend_request" }');
    expect(router).toContain('data: { source: "friend_request_response" }');
    expect(router).not.toContain("data: { requesterId:");
    expect(layout).toContain('useRealtimeSubscription({ channels: [], onUpdate: refreshUnreadNotifications, enabled: isAuthenticated })');
    expect(layout).toContain("utils.notifications.getUnreadCount.invalidate()");
    expect(layout).not.toContain("refetchInterval: 60_000");
  });
});
