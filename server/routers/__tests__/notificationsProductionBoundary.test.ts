/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const routerSource = readFileSync(resolve(root, "server/routers/notifications.ts"), "utf8");
const pageSource = readFileSync(resolve(root, "client/src/pages/Notifications.tsx"), "utf8");
const groupChatSource = readFileSync(resolve(root, "server/routers/groupChat.ts"), "utf8");

describe("notification production boundary", () => {
  it("limits notification reads to the authenticated account and supports persisted unread filtering", () => {
    expect(routerSource).toContain("eq(notifications.userId, ctx.user.id)");
    expect(routerSource).toContain('readState: z.enum(["all", "unread", "read"])');
    expect(routerSource).toContain("input.type ? eq(notifications.type, input.type) : undefined");
    expect(routerSource).toContain('input.sort === "oldest" ? asc(notifications.createdAt) : desc(notifications.createdAt)');
  });

  it("requires ownership for individual state changes and only bulk-updates the authenticated account", () => {
    expect(routerSource).toContain('throw new TRPCError({ code: "FORBIDDEN" })');
    expect(routerSource).toContain("notification[0].userId !== ctx.user.id");
    expect(routerSource).toContain("eq(notifications.isRead, false)");
    expect(routerSource).toContain(".set({ isRead: true, readAt: new Date() })");
  });

  it("does not expose a client-created notification mutation and renders persisted records only", () => {
    expect(routerSource).not.toContain("create: protectedProcedure");
    expect(routerSource).not.toContain("db.insert(notifications).values");
    expect(pageSource).toContain("trpc.notifications.getAll.useQuery");
    expect(pageSource).toContain("No matching persisted notifications");
    expect(pageSource).not.toContain("const notifications = [");
  });

  it("creates group invitation notifications only from the server and refreshes recipient records from a mutation-only private update", () => {
    expect(groupChatSource).toContain("await db.insert(notifications).values");
    expect(groupChatSource).toContain('type: "group_invite"');
    expect(groupChatSource).toContain('message: "You have a pending Streama group invitation."');
    expect(groupChatSource).toContain('realtimeManager.sendToUser(String(input.userId)');
    expect(groupChatSource).toContain('data: { source: "group_invite" }');
    expect(groupChatSource).not.toContain("message: input.message");
    expect(pageSource).toContain('useRealtimeSubscription({ channels: [], onUpdate: refreshNotifications })');
    expect(pageSource).toContain("utils.notifications.getUnreadCount.invalidate()");
    expect(pageSource).toContain("Live account notifications connected");
    expect(pageSource).toContain("notification.actionUrl");
    expect(pageSource).toContain("actionUrl.startsWith('/')");
    expect(pageSource).not.toContain("window.location.assign('/notifications')");
  });
});
