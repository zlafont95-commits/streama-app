/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/realtime.ts"), "utf8");

describe("legacy realtime route production boundary", () => {
  it("does not return fabricated conversations, messages, presence, activities, or notifications", () => {
    expect(source).toContain("available: false");
    ["demoConversations", "demoMessages", "demoPresence", "demoActivityFeed", "demoNotifications", "msg-${Date.now()}", "conv-${Date.now()}"]
      .forEach(marker => expect(source).not.toContain(marker));
  });

  it("states the persisted messaging, consented visibility, and durable delivery prerequisites", () => {
    expect(source).toContain("persisted messaging");
    expect(source).toContain("consented visibility");
    expect(source).toContain("durable delivery infrastructure");
  });
});
