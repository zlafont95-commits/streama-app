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
const router = readFileSync(resolve(root, "server/routers/chat.ts"), "utf8");
const messages = readFileSync(resolve(root, "client/src/pages/Messages.tsx"), "utf8");

describe("direct-message realtime production boundary", () => {
  it("sends mutation-only invalidations to both authenticated conversation participants", () => {
    expect(router).toContain("function sendChatInvalidation(...userIds: number[])");
    expect(router).toContain("sendChatInvalidation(ctx.user.id, input.recipientId)");
    expect(router).toContain('data: { source: "direct_message" }');
    expect(router).not.toContain("content: input.message");
    expect(router).not.toContain("message: { id: messageId");
  });

  it("refreshes protected conversation queries through realtime invalidation instead of polling", () => {
    expect(messages).toContain("useRealtimeSubscription({ channels: [], onUpdate: handleRealtimeUpdate })");
    expect(messages).toContain("utils.chat.getConversation.invalidate()");
    expect(messages).toContain("utils.chat.getConversations.invalidate()");
    expect(messages).not.toContain("refetchInterval");
  });
});
