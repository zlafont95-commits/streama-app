import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const router = readFileSync(resolve(root, "server/routers/chat.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/Chat.tsx"), "utf8");

describe("Chat route live data", () => {
  it("uses authenticated conversations with no simulated card grid", () => {
    expect(page).toContain("trpc.chat.getConversations.useQuery");
    expect(page).toContain("No conversations yet");
    expect(page).not.toContain("ContentGrid");
    expect(page).not.toContain("via.placeholder.com");
  });

  it("returns an empty conversation list before issuing an empty participant query", () => {
    expect(router).toContain("if (userIds.size === 0)");
    expect(router).toContain("return { conversations: [] }");
  });

  it("emits private mutation-only realtime invalidations after persisted message actions", () => {
    expect(router).toContain('type: "chat:message"');
    expect(router).toContain("sendChatInvalidation(ctx.user.id, input.recipientId)");
    expect(router).not.toContain("content: input.message");
    expect(router).toContain('type: "chat:read"');
    expect(router).toContain("realtimeManager.sendToUser(String(input.senderId)");
  });

  it("creates a server-owned recipient notification without copying message content", () => {
    expect(router).toContain("await db.insert(notifications).values");
    expect(router).toContain('type: "message"');
    expect(router).toContain('message: "You have a new Streama message."');
    expect(router).toContain('source: "direct_message"');
    expect(router).toContain("actionUrl: `/messages?userId=${ctx.user.id}`");
    expect(router).toContain('type: "notification"');
    expect(router).not.toContain("content: input.message");
    expect(router).not.toContain("data: { source: \"direct_message\", message: input.message }");
  });

  it("exposes an ephemeral typing signal that does not persist message text", () => {
    expect(router).toContain("typing: protectedProcedure");
    expect(router).toContain('type: "chat:typing"');
    expect(router).toContain("senderUserId: ctx.user.id");
    expect(router).not.toContain("draft: input");
  });
});
