/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, expect, it, vi } from "vitest";

const { broadcast } = vi.hoisted(() => ({ broadcast: vi.fn() }));

vi.mock("../wsServer", () => ({
  getWebSocketManager: () => ({ broadcast }),
}));

import { PresenceEventEmitter } from "../eventEmitters";

describe("PresenceEventEmitter privacy boundary", () => {
  it("does not publish a private user ID or status on the public presence channel", () => {
    const emitter = new PresenceEventEmitter();

    emitter.emitUserOnline(42, "online");

    expect(broadcast).not.toHaveBeenCalled();
  });

  it("retains the local event for private in-process listeners", () => {
    const emitter = new PresenceEventEmitter();
    const listener = vi.fn();
    emitter.on("presence", listener);

    emitter.emitUserOnline(42, "idle");

    expect(listener).toHaveBeenCalledWith({ userId: 42, status: "idle" });
  });
});
