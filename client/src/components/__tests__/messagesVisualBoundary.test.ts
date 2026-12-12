/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(
  resolve(process.cwd(), "client/src/pages/Messages.tsx"),
  "utf8"
);

describe("Messages glass visual and production boundaries", () => {
  it("uses page-scoped glass surfaces without relying on global shell changes", () => {
    expect(page).toContain("streama-page-shell");
    expect(page).toContain("glass-hero-panel");
    expect(page).toContain("glass-control-panel");
    expect(page).toContain("backdrop-blur-xl");
    expect(page).toContain("focus-visible:ring-2");
    expect(page).toContain('aria-label="Direct message workspace"');
  });

  it("keeps conversations and message retrieval scoped to the selected authorized participant", () => {
    expect(page).toContain("trpc.chat.getConversations.useQuery");
    expect(page).toContain("trpc.chat.getConversation.useQuery");
    expect(page).toContain("{ enabled: selectedUserId !== null }");
    expect(page).toContain("if (!selectedUserId || !draft.trim()) return;");
    expect(page).toContain(
      "send.mutate({ recipientId: selectedUserId, message: draft.trim() })"
    );
    expect(page).toContain(
      "markAsRead.mutate({ senderId: selectedConversation.user.id })"
    );
    expect(page).not.toMatch(/sampleMessages|mockMessages|fakeConversation/i);
  });

  it("retains truthful loading, error, and empty states rather than inventing conversations", () => {
    expect(page).toContain("Loading your conversations…");
    expect(page).toContain("Messages are temporarily unavailable.");
    expect(page).toContain(
      "When you exchange messages with another Streama member"
    );
    expect(page).toContain("No messages yet. Start the conversation below.");
    expect(page).toContain(
      "Conversation could not be loaded. Try selecting it again."
    );
    expect(page).toContain("{list.length} conversations");
  });

  it("keeps participant privacy and announces message status accessibly", () => {
    expect(page).toContain(
      "Messages are visible only to participants in each conversation."
    );
    expect(page).toContain('aria-labelledby="conversation-list-heading"');
    expect(page).toContain('aria-label="Conversation threads"');
    expect(page).toContain("aria-pressed={isSelected}");
    expect(page).toContain('role="log"');
    expect(page).toContain('aria-label="Messages"');
    expect(page).toContain('role="status"');
    expect(page).toContain('aria-live="polite"');
    expect(page).toContain('role="alert"');
    expect(page).toContain('htmlFor="message-draft"');
    expect(page).toContain('className="sr-only"');
    expect(page).toContain('send.isPending ? "Sending…" : "Send"');
  });
});
