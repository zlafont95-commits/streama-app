/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("GroupChat consented conversation foundation", () => {
  const schema = projectFile("drizzle/schema.ts");
  const migration = projectFile("drizzle/0027_consented_group_conversation_membership.sql");
  const router = projectFile("server/routers/groupChat.ts");
  const page = projectFile("client/src/pages/GroupChat.tsx");
  const websocket = projectFile("server/websocket/wsServer.ts");

  it("persists explicit one-per-user group membership with database-level uniqueness", () => {
    expect(schema).toContain('export const crossPlatformGroupMembers = mysqlTable');
    expect(schema).toContain('uniqueIndex("cross_platform_group_members_group_user_unique")');
    expect(migration).toContain('UNIQUE(`group_id`,`user_id`)');
    expect(migration).toContain("FOREIGN KEY (`group_id`) REFERENCES `cross_platform_groups`(`id`)");
  });

  it("requires group access before reading or sending messages and creates membership only on accepted invites", () => {
    expect(router).toContain("async function requireGroupAccess");
    expect(router).toContain("await requireGroupAccess(db, ctx.user.id, input.groupId);");
    expect(router).toContain('if (input.accept) await db.insert(crossPlatformGroupMembers)');
    expect(router).toContain('invite.status !== "pending"');
    expect(router).toContain('role !== "owner"');
  });

  it("uses live protected group-chat queries rather than the old placeholder grid", () => {
    expect(page).toContain("trpc.groupChat.listGroups.useQuery");
    expect(page).toContain("trpc.groupChat.listInvites.useQuery");
    expect(page).toContain("trpc.groupChat.listMessages.useQuery");
    expect(page).toContain("trpc.groupChat.sendMessage.useMutation");
    expect(page).toContain("Group access is consented");
    expect(page).not.toContain("Using mock data instead");
  });

  it("authorizes the group channel by owner or confirmed membership and relays only message invalidations", () => {
    expect(websocket).toContain('channel.startsWith("group:")');
    expect(websocket).toContain("crossPlatformGroupMembers");
    expect(websocket).toContain("group[0].createdBy === userId");
    expect(router).toContain('realtimeManager.broadcast(`group:${input.groupId}`');
    expect(router).toContain('message: { groupId: input.groupId }');
    expect(router).not.toContain("message: input.content");
    expect(page).toContain("useRealtimeSubscription({ channels: selectedGroupId ? [`group:${selectedGroupId}`] : []");
    expect(page).toContain("Live private messages connected");
    expect(page).not.toContain("refetchInterval: 8_000");
  });
});
