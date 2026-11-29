/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/hooks/useRealtimeSubscription.ts"), "utf8");

describe("shared realtime connection production boundary", () => {
  it("uses one shared authenticated socket and reference-counts subscription channels", () => {
    expect(source).toContain("class SharedRealtimeConnection");
    expect(source).toContain("const sharedRealtimeConnection = new SharedRealtimeConnection()");
    expect(source).toContain("private readonly subscribers = new Map<number, SharedSubscriber>()");
    expect(source).toContain('this.send("unsubscribe", channel)');
    expect(source).toContain("if (this.subscribers.size === 0) this.close()");
  });

  it("keeps bounded reconnection and unwraps both authorized channel and private-user envelopes", () => {
    expect(source).toContain("getReconnectDelayMs(this.reconnectAttempts)");
    expect(source).toContain('received.type === "update" || received.type === "user-update"');
    expect(source).not.toContain("setInterval(");
  });
});
