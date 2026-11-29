/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * The authenticated WebSocket bridge owns connection and channel membership state.
 * This module intentionally provides only relay primitives for verified, private
 * server events; it does not manufacture catalog, activity, leaderboard, or
 * trending broadcasts.
 */

import { EventEmitter } from "events";

class RealtimeSubscriptionManager extends EventEmitter {
  private readonly subscriptions = new Map<string, Set<string>>();
  private readonly userConnections = new Map<string, Set<string>>();

  /** Track a private channel membership for lifecycle cleanup and relay accounting. */
  subscribe(userId: string, channel: string): void {
    const subscribers = this.subscriptions.get(channel) ?? new Set<string>();
    subscribers.add(userId);
    this.subscriptions.set(channel, subscribers);

    const channels = this.userConnections.get(userId) ?? new Set<string>();
    channels.add(channel);
    this.userConnections.set(userId, channels);
  }

  /** Remove a private channel membership without affecting other subscribed channels. */
  unsubscribe(userId: string, channel: string): void {
    this.subscriptions.get(channel)?.delete(userId);
    this.userConnections.get(userId)?.delete(channel);
  }

  /** Remove all tracked private channel memberships for a disconnected user. */
  disconnectUser(userId: string): void {
    for (const channel of this.userConnections.get(userId) ?? []) {
      this.subscriptions.get(channel)?.delete(userId);
    }
    this.userConnections.delete(userId);
  }

  /** Relay a server-verified channel event to the authenticated WebSocket bridge. */
  broadcast(channel: string, message: unknown): void {
    this.emit("broadcast", {
      channel,
      message,
      // Recipient routing occurs in the WebSocket bridge after channel authorization.
      recipientCount: this.subscriptions.get(channel)?.size ?? 0,
      timestamp: new Date(),
    });
  }

  /** Deliver a server-verified event to a particular authenticated user connection. */
  sendToUser(userId: string, message: unknown): void {
    this.emit("user-message", {
      userId,
      message,
      timestamp: new Date(),
    });
  }
}

/** Singleton relay consumed by the authenticated WebSocket bridge. */
export const realtimeManager = new RealtimeSubscriptionManager();

/** Refreshes an authorized administrator aggregate query without sending analytics data over WebSocket. */
export function broadcastAdminAnalyticsInvalidation(): void {
  realtimeManager.broadcast("admin:analytics", {
    type: "analytics",
    action: "updated",
    data: { source: "verified_payment" },
  });
}

/** Broadcast verified collaborative-playlist changes only to the authorized playlist channel. */
export function broadcastCollaborativePlaylistUpdate(
  playlistId: number,
  action: "member_invited" | "member_removed" | "member_role_changed" | "tracks_updated",
  data: Record<string, unknown>,
): void {
  realtimeManager.broadcast(`playlist:${playlistId}`, {
    type: "playlist",
    action: "updated",
    data: { playlistId, collaborationAction: action, ...data },
    timestamp: new Date(),
  });
}
