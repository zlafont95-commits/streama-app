/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * These tests exercise the authenticated WebSocket manager's real protocol behavior.
 * No test creates customer data, browser state, subscriptions, or provider activity.
 */

import { createServer } from "node:http";
import { describe, expect, it, vi } from "vitest";
import { WebSocket } from "ws";
import { WebSocketManager } from "../websocket/wsServer";

type Message = Record<string, unknown>;
type SocketStub = WebSocket & { send: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> };
type ManagerInternals = {
  connections: Map<string, { userId: number; ws: WebSocket }>;
  subscriptions: Map<string, Set<string>>;
  handleMessage(clientId: string, raw: string): Promise<void>;
  handleDisconnect(clientId: string): void;
};

const publicChannels = ["tracks", "videos", "podcasts", "playlists", "activity", "leaderboard", "presence", "trending", "watch-parties", "streaming-groups"] as const;
const ownedChannelPrefixes = ["user", "notifications", "activity", "achievements", "payments", "subscriptions"] as const;
const invalidPrivateChannels = ["playlist:0", "playlist:-1", "group:0", "group:invalid", "queue:not-a-uuid", "watch-party:0", "watch-party:not-a-number", "streaming-group:0", "streaming-group:not-a-number", "unrecognized:123"] as const;

function createManager() {
  return new WebSocketManager(createServer());
}

function internals(manager: WebSocketManager) {
  return manager as unknown as ManagerInternals;
}

function attachClient(manager: WebSocketManager, clientId: string, userId: number, readyState = WebSocket.OPEN): SocketStub {
  const ws = {
    readyState,
    send: vi.fn(),
    close: vi.fn(),
  } as unknown as SocketStub;
  internals(manager).connections.set(clientId, { userId, ws });
  return ws;
}

function messages(ws: SocketStub): Message[] {
  return ws.send.mock.calls.map(([payload]) => JSON.parse(String(payload)) as Message);
}

function latestMessage(ws: SocketStub): Message {
  const sent = messages(ws);
  expect(sent.length).toBeGreaterThan(0);
  return sent[sent.length - 1]!;
}

describe("authenticated WebSocket manager runtime behavior", () => {
  it.each(publicChannels)("authorizes and acknowledges the public %s channel", async channel => {
    const manager = createManager();
    const ws = attachClient(manager, `public-${channel}`, 7);

    await internals(manager).handleMessage(`public-${channel}`, JSON.stringify({ type: "subscribe", channel }));

    expect(latestMessage(ws)).toMatchObject({ type: "subscribed", channel, timestamp: expect.any(String) });
    expect(internals(manager).subscriptions.get(channel)).toEqual(new Set([`public-${channel}`]));
    manager.shutdown();
  });

  it.each(ownedChannelPrefixes)("authorizes a member only on their own %s channel", async prefix => {
    const manager = createManager();
    const ws = attachClient(manager, `owned-${prefix}`, 42);
    const channel = `${prefix}:42`;

    await internals(manager).handleMessage(`owned-${prefix}`, JSON.stringify({ type: "subscribe", channel }));

    expect(latestMessage(ws)).toMatchObject({ type: "subscribed", channel, timestamp: expect.any(String) });
    manager.shutdown();
  });

  it.each(invalidPrivateChannels)("rejects unauthorized or malformed private channel %s", async channel => {
    const manager = createManager();
    const ws = attachClient(manager, `invalid-${channel}`, 7);

    await internals(manager).handleMessage(`invalid-${channel}`, JSON.stringify({ type: "subscribe", channel }));

    expect(latestMessage(ws)).toEqual({ type: "error", message: "Not authorized for this real-time channel" });
    expect(internals(manager).subscriptions.has(channel)).toBe(false);
    manager.shutdown();
  });

  it.each([
    "{",
    "[]",
    JSON.stringify({}),
    JSON.stringify({ type: "subscribe" }),
    JSON.stringify({ type: "unsubscribe" }),
    JSON.stringify({ type: "publish", channel: "tracks" }),
    JSON.stringify({ type: "subscribe", channel: "" }),
    JSON.stringify({ type: "update", channel: "activity" }),
  ])("fails closed for malformed or unsupported protocol input %s", async raw => {
    const manager = createManager();
    const ws = attachClient(manager, `protocol-${raw.length}`, 7);

    await internals(manager).handleMessage(`protocol-${raw.length}`, raw);

    expect(latestMessage(ws).type).toBe("error");
    manager.shutdown();
  });

  it("answers a protocol ping without adding a channel subscription", async () => {
    const manager = createManager();
    const ws = attachClient(manager, "ping-client", 7);

    await internals(manager).handleMessage("ping-client", JSON.stringify({ type: "ping" }));

    expect(latestMessage(ws)).toMatchObject({ type: "pong", timestamp: expect.any(String) });
    expect(manager.getStats().totalChannels).toBe(0);
    manager.shutdown();
  });

  it.each(publicChannels)("broadcasts a compact update only to subscribers of %s", channel => {
    const manager = createManager();
    const recipient = attachClient(manager, `recipient-${channel}`, 7);
    const observer = attachClient(manager, `observer-${channel}`, 8);
    internals(manager).subscriptions.set(channel, new Set([`recipient-${channel}`]));

    manager.broadcast(channel, { type: "content", action: "updated" });

    expect(latestMessage(recipient)).toMatchObject({ type: "update", channel, data: { type: "content", action: "updated" }, timestamp: expect.any(String) });
    expect(observer.send).not.toHaveBeenCalled();
    manager.shutdown();
  });

  it.each(publicChannels)("keeps duplicate subscriptions to %s idempotent", async channel => {
    const manager = createManager();
    const clientId = `duplicate-${channel}`;
    const ws = attachClient(manager, clientId, 7);

    await internals(manager).handleMessage(clientId, JSON.stringify({ type: "subscribe", channel }));
    await internals(manager).handleMessage(clientId, JSON.stringify({ type: "subscribe", channel }));

    expect(internals(manager).subscriptions.get(channel)).toEqual(new Set([clientId]));
    expect(messages(ws).filter(message => message.type === "subscribed")).toHaveLength(2);
    manager.shutdown();
  });

  it.each(publicChannels)("removes the last subscription on unsubscribe from %s", async channel => {
    const manager = createManager();
    const clientId = `unsubscribe-${channel}`;
    const ws = attachClient(manager, clientId, 7);
    internals(manager).subscriptions.set(channel, new Set([clientId]));

    await internals(manager).handleMessage(clientId, JSON.stringify({ type: "unsubscribe", channel }));

    expect(internals(manager).subscriptions.has(channel)).toBe(false);
    expect(latestMessage(ws)).toMatchObject({ type: "unsubscribed", channel, timestamp: expect.any(String) });
    manager.shutdown();
  });

  it.each(ownedChannelPrefixes)("delivers private user updates to matching connections for %s events", prefix => {
    const manager = createManager();
    const matching = attachClient(manager, `match-${prefix}`, 7);
    const other = attachClient(manager, `other-${prefix}`, 8);

    manager.broadcastToUser(7, { type: prefix, action: "updated" });

    expect(latestMessage(matching)).toMatchObject({ type: "user-update", data: { type: prefix, action: "updated" }, timestamp: expect.any(String) });
    expect(other.send).not.toHaveBeenCalled();
    manager.shutdown();
  });

  it.each(publicChannels)("does not send %s updates to a closed socket", channel => {
    const manager = createManager();
    const closed = attachClient(manager, `closed-${channel}`, 7, WebSocket.CLOSED);
    internals(manager).subscriptions.set(channel, new Set([`closed-${channel}`]));

    manager.broadcast(channel, { type: "content", action: "updated" });

    expect(closed.send).not.toHaveBeenCalled();
    manager.shutdown();
  });

  it.each(publicChannels)("handles a broadcast with no %s subscribers without delivery", channel => {
    const manager = createManager();

    expect(() => manager.broadcast(channel, { type: "content", action: "updated" })).not.toThrow();
    expect(manager.getStats().totalChannels).toBe(0);
    manager.shutdown();
  });

  it.each([1, 2, 3, 4, 5])("reports a correct connection and channel topology for %i subscriptions", count => {
    const manager = createManager();
    const channels = publicChannels.slice(0, count);

    channels.forEach((channel, index) => {
      const clientId = `stats-${count}-${index}`;
      attachClient(manager, clientId, index + 1);
      internals(manager).subscriptions.set(channel, new Set([clientId]));
    });

    const stats = manager.getStats();
    expect(stats.totalConnections).toBe(count);
    expect(stats.totalChannels).toBe(count);
    expect(stats.channels).toHaveLength(count);
    manager.shutdown();
  });

  it.each(publicChannels)("cleans all %s subscriptions when a client disconnects", channel => {
    const manager = createManager();
    const clientId = `disconnect-${channel}`;
    attachClient(manager, clientId, 7);
    internals(manager).subscriptions.set(channel, new Set([clientId]));

    internals(manager).handleDisconnect(clientId);

    expect(manager.getStats()).toEqual({ totalConnections: 0, totalChannels: 0, channels: [] });
    manager.shutdown();
  });

  it.each(["primary", "secondary", "mobile", "desktop", "tablet", "reconnect", "listener", "owner", "member", "admin"])("sends only to an active client connection for %s delivery", label => {
    const manager = createManager();
    const active = attachClient(manager, `active-${label}`, 7);
    const closed = attachClient(manager, `closed-client-${label}`, 8, WebSocket.CLOSED);

    manager.sendToClient(`active-${label}`, { type: "notice", label });
    manager.sendToClient(`closed-client-${label}`, { type: "notice", label });

    expect(latestMessage(active)).toEqual({ type: "notice", label });
    expect(closed.send).not.toHaveBeenCalled();
    manager.shutdown();
  });

  it("closes active client sockets and clears state during controlled shutdown", () => {
    const manager = createManager();
    const first = attachClient(manager, "shutdown-first", 7);
    const second = attachClient(manager, "shutdown-second", 8);
    internals(manager).subscriptions.set("activity", new Set(["shutdown-first", "shutdown-second"]));

    manager.shutdown();

    expect(first.close).toHaveBeenCalledTimes(1);
    expect(second.close).toHaveBeenCalledTimes(1);
    expect(manager.getStats()).toEqual({ totalConnections: 0, totalChannels: 0, channels: [] });
  });
});
