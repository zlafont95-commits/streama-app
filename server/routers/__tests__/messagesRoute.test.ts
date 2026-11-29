/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Messages route", () => {
  const page = projectFile("client/src/pages/Messages.tsx");
  const router = projectFile("server/routers/chat.ts");

  it("uses protected conversations, participant-scoped messages, and server-side delivery", () => {
    expect(router).toContain("getConversations: protectedProcedure");
    expect(router).toContain("getConversation: protectedProcedure");
    expect(router).toContain("send: protectedProcedure");
    expect(page).toContain("trpc.chat.getConversations.useQuery");
    expect(page).toContain("trpc.chat.getConversation.useQuery");
    expect(page).toContain("trpc.chat.send.useMutation");
  });

  it("replaces the placeholder grid with authenticated loading, unread, message, and composer states", () => {
    expect(page).toContain("Loading your conversations…");
    expect(page).toContain("Recent conversations");
    expect(page).toContain("Private conversation");
    expect(page).toContain("Write a message");
    expect(page).not.toContain("ContentGrid");
  });

  it("marks a selected participant's unread messages through the protected server procedure", () => {
    expect(page).toContain("trpc.chat.markAsRead.useMutation");
    expect(page).toContain("markAsRead.mutate({ senderId: selectedConversation.user.id })");
  });
});
