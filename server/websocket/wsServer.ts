/*
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import type { Request } from "express";
import { randomUUID } from "crypto";
import { Server as HTTPServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { and, eq } from "drizzle-orm";
import { collaborativeMusicQueues, collaborativePlaylists, crossPlatformGroupMembers, crossPlatformGroups, groupMembers, playlists, queueParticipants, streamingGroups, users, watchParties, watchPartyMembers } from "../../drizzle/schema";
import { getDb } from "../db";
import { realtimeManager } from "../services/realtimeSubscriptions";
import { sdk } from "../_core/sdk";

type Connection = { userId: number; ws: WebSocket };
type RealtimeBroadcast = { channel: string; message: unknown };
type RealtimeUserMessage = { userId: string; message: unknown };

const PUBLIC_CHANNELS = new Set(["tracks", "videos", "podcasts", "playlists", "activity", "leaderboard", "presence", "trending", "watch-parties", "streaming-groups", "streams:live"]);
const OWNED_CHANNEL_PREFIXES = ["user:", "notifications:", "activity:", "achievements:", "payments:", "subscriptions:"];

function isOwnChannel(channel: string, userId: number) {
  return OWNED_CHANNEL_PREFIXES.some(prefix => channel === `${prefix}${userId}`);
}

/** Authenticated WebSocket transport with channel-level authorization. */
export class WebSocketManager {
  private readonly wss: WebSocketServer;
  private readonly connections = new Map<string, Connection>();
  private readonly subscriptions = new Map<string, Set<string>>();

  constructor(server: HTTPServer) {
    this.wss = new WebSocketServer({ server, path: "/api/ws", perMessageDeflate: false });
    this.wss.on("connection", (ws, request) => {
      void this.handleConnection(ws, request);
    });
  }

  private async handleConnection(ws: WebSocket, request: import("http").IncomingMessage) {
    let user;
    try {
      user = await sdk.authenticateRequest(request as unknown as Request);
    } catch {
      ws.close(1008, "Authentication required");
      return;
    }

    const clientId = this.generateClientId();
    this.connections.set(clientId, { userId: user.id, ws });
    ws.on("message", raw => {
      void this.handleMessage(clientId, raw.toString());
    });
    ws.on("close", () => this.handleDisconnect(clientId));
    ws.on("error", error => {
      console.error(`[WebSocket] Error for ${clientId}:`, error);
      this.handleDisconnect(clientId);
    });
    this.sendToClient(clientId, { type: "connected", clientId, timestamp: new Date().toISOString() });
  }

  private async handleMessage(clientId: string, raw: string) {
    let message: { type?: string; channel?: string };
    try {
      message = JSON.parse(raw) as { type?: string; channel?: string };
    } catch {
      this.sendToClient(clientId, { type: "error", message: "Invalid message format" });
      return;
    }

    if (message.type === "ping") {
      this.sendToClient(clientId, { type: "pong", timestamp: new Date().toISOString() });
      return;
    }
    if (!message.channel || (message.type !== "subscribe" && message.type !== "unsubscribe")) {
      this.sendToClient(clientId, { type: "error", message: "Unsupported real-time message" });
      return;
    }
    if (message.type === "subscribe") await this.subscribe(clientId, message.channel);
    else this.unsubscribe(clientId, message.channel);
  }

  private async canSubscribe(userId: number, channel: string) {
    if (channel === "admin:analytics") {
      const db = await getDb();
      if (!db) return false;
      const account = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
      return account[0]?.role === "admin";
    }
    if (PUBLIC_CHANNELS.has(channel) || isOwnChannel(channel, userId)) return true;
    if (!channel.startsWith("playlist:") && !channel.startsWith("group:") && !channel.startsWith("queue:") && !channel.startsWith("watch-party:") && !channel.startsWith("streaming-group:")) return false;
    const db = await getDb();
    if (!db) return false;

    if (channel.startsWith("group:")) {
      const groupId = Number(channel.slice("group:".length));
      if (!Number.isSafeInteger(groupId) || groupId <= 0) return false;
      const group = await db.select().from(crossPlatformGroups).where(eq(crossPlatformGroups.id, groupId)).limit(1);
      if (!group[0] || !group[0].isActive) return false;
      if (group[0].createdBy === userId) return true;
      const membership = await db.select({ id: crossPlatformGroupMembers.id }).from(crossPlatformGroupMembers).where(and(eq(crossPlatformGroupMembers.groupId, groupId), eq(crossPlatformGroupMembers.userId, userId))).limit(1);
      return Boolean(membership[0]);
    }

    if (channel.startsWith("queue:")) {
      const queueId = channel.slice("queue:".length);
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(queueId)) return false;
      const queue = await db.select().from(collaborativeMusicQueues).where(eq(collaborativeMusicQueues.id, queueId)).limit(1);
      if (!queue[0] || !queue[0].isActive) return false;
      if (queue[0].hostId === userId) return true;
      const membership = await db.select({ id: queueParticipants.id }).from(queueParticipants).where(and(eq(queueParticipants.queueId, queueId), eq(queueParticipants.userId, userId))).limit(1);
      return Boolean(membership[0]);
    }

    if (channel.startsWith("watch-party:")) {
      const partyId = Number(channel.slice("watch-party:".length));
      if (!Number.isSafeInteger(partyId) || partyId <= 0) return false;
      const party = await db.select().from(watchParties).where(eq(watchParties.id, partyId)).limit(1);
      if (!party[0]) return false;
      if (party[0].isPublic || party[0].hostId === userId) return true;
      const membership = await db.select({ id: watchPartyMembers.id }).from(watchPartyMembers).where(and(eq(watchPartyMembers.partyId, partyId), eq(watchPartyMembers.userId, userId))).limit(1);
      return Boolean(membership[0]);
    }

    if (channel.startsWith("streaming-group:")) {
      const groupId = Number(channel.slice("streaming-group:".length));
      if (!Number.isSafeInteger(groupId) || groupId <= 0) return false;
      const group = await db.select().from(streamingGroups).where(eq(streamingGroups.id, groupId)).limit(1);
      if (!group[0]) return false;
      if (group[0].ownerId === userId) return true;
      const membership = await db.select({ id: groupMembers.id }).from(groupMembers).where(and(eq(groupMembers.groupId, groupId), eq(groupMembers.userId, userId))).limit(1);
      return Boolean(membership[0]);
    }

    const playlistId = Number(channel.slice("playlist:".length));
    if (!Number.isSafeInteger(playlistId) || playlistId <= 0) return false;
    const playlist = await db.select().from(playlists).where(eq(playlists.id, playlistId)).limit(1);
    if (!playlist[0]) return false;
    if (playlist[0].userId === userId) return true;
    const membership = await db
      .select({ id: collaborativePlaylists.id })
      .from(collaborativePlaylists)
      .where(and(eq(collaborativePlaylists.playlistId, playlistId), eq(collaborativePlaylists.userId, userId)))
      .limit(1);
    return Boolean(membership[0]);
  }

  private async subscribe(clientId: string, channel: string) {
    const connection = this.connections.get(clientId);
    if (!connection) return;
    if (!(await this.canSubscribe(connection.userId, channel))) {
      this.sendToClient(clientId, { type: "error", message: "Not authorized for this real-time channel" });
      return;
    }
    const subscribers = this.subscriptions.get(channel) ?? new Set<string>();
    subscribers.add(clientId);
    this.subscriptions.set(channel, subscribers);
    this.sendToClient(clientId, { type: "subscribed", channel, timestamp: new Date().toISOString() });
  }

  private unsubscribe(clientId: string, channel: string) {
    const subscribers = this.subscriptions.get(channel);
    if (subscribers) {
      subscribers.delete(clientId);
      if (subscribers.size === 0) this.subscriptions.delete(channel);
    }
    this.sendToClient(clientId, { type: "unsubscribed", channel, timestamp: new Date().toISOString() });
  }

  private handleDisconnect(clientId: string) {
    this.connections.delete(clientId);
    this.subscriptions.forEach((subscribers, channel) => {
      subscribers.delete(clientId);
      if (subscribers.size === 0) this.subscriptions.delete(channel);
    });
  }

  public sendToClient(clientId: string, data: unknown) {
    const connection = this.connections.get(clientId);
    if (connection?.ws.readyState === WebSocket.OPEN) connection.ws.send(JSON.stringify(data));
  }

  public broadcast(channel: string, data: unknown) {
    const subscribers = this.subscriptions.get(channel);
    if (!subscribers) return;
    const message = { type: "update", channel, data, timestamp: new Date().toISOString() };
    subscribers.forEach(clientId => this.sendToClient(clientId, message));
  }

  public broadcastToUser(userId: number, data: unknown) {
    this.connections.forEach((connection, clientId) => {
      if (connection.userId === userId) this.sendToClient(clientId, { type: "user-update", data, timestamp: new Date().toISOString() });
    });
  }

  public getStats() {
    return {
      totalConnections: this.connections.size,
      totalChannels: this.subscriptions.size,
      channels: Array.from(this.subscriptions.entries()).map(([name, subscribers]) => ({ name, subscribers: subscribers.size })),
    };
  }

  public shutdown() {
    this.connections.forEach(({ ws }) => ws.close());
    this.connections.clear();
    this.subscriptions.clear();
    this.wss.close();
  }

  private generateClientId() {
    return `client_${randomUUID()}`;
  }
}

let wsManager: WebSocketManager | null = null;
let realtimeRelay: ((event: RealtimeBroadcast) => void) | null = null;
let realtimeUserRelay: ((event: RealtimeUserMessage) => void) | null = null;

export function initializeWebSocket(server: HTTPServer): WebSocketManager {
  if (!wsManager) {
    wsManager = new WebSocketManager(server);
    realtimeRelay = event => wsManager?.broadcast(event.channel, event.message);
    realtimeManager.on("broadcast", realtimeRelay);
    realtimeUserRelay = event => {
      const userId = Number(event.userId);
      if (Number.isSafeInteger(userId) && userId > 0) wsManager?.broadcastToUser(userId, event.message);
    };
    realtimeManager.on("user-message", realtimeUserRelay);
    console.log("[WebSocket] Server initialized");
  }
  return wsManager;
}

export function getWebSocketManager() {
  return wsManager;
}

export function shutdownWebSocket() {
  if (realtimeRelay) realtimeManager.off("broadcast", realtimeRelay);
  if (realtimeUserRelay) realtimeManager.off("user-message", realtimeUserRelay);
  realtimeRelay = null;
  realtimeUserRelay = null;
  wsManager?.shutdown();
  wsManager = null;
  console.log("[WebSocket] Server shutdown");
}
