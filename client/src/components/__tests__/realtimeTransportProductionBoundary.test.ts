/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("realtime transport production boundary", () => {
  it("keeps the authenticated shared transport as the only browser WebSocket hook", () => {
    const sharedTransport = readFileSync(resolve(process.cwd(), "client/src/hooks/useRealtimeSubscription.ts"), "utf8");

    expect(sharedTransport).toContain("/api/ws");
    expect(existsSync(resolve(process.cwd(), "client/src/hooks/useRealtimeSubscriptions.ts"))).toBe(false);
  });

  it("keeps native lifecycle cleanup, on-demand ping-pong, and immediate mutation invalidations instead of timer-driven heartbeats or batches", () => {
    const server = readFileSync(resolve(process.cwd(), "server/websocket/wsServer.ts"), "utf8");
    const decisions = readFileSync(resolve(process.cwd(), "WEBSOCKET_TRANSPORT_DECISIONS.md"), "utf8");

    expect(server).toContain('message.type === "ping"');
    expect(server).toContain('type: "pong"');
    expect(server).not.toContain("setInterval(");
    expect(decisions).toContain("does not batch mutation invalidations");
    expect(decisions).toContain("bounded exponential backoff");
  });
});
