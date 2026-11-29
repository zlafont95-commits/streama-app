/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface ContentUpdate {
  type: "track" | "video" | "podcast" | "playlist" | "activity" | "notification";
  action: "created" | "updated" | "deleted";
  data: unknown;
  timestamp: Date;
}

export interface CompanionRealtimeUpdate {
  type: `companion:${string}`;
  companion?: unknown;
  experienceEarned?: number;
  summary?: string;
  timestamp?: Date | string;
}

export interface ChatRealtimeUpdate {
  type: "chat:message" | "chat:read" | "chat:typing";
  senderUserId?: number;
  readerUserId?: number;
  isTyping?: boolean;
  message?: unknown;
}

export interface AccountRealtimeUpdate {
  type: "analytics" | "call" | "dj" | "payment" | "points" | "profile" | "queue" | "settings" | "streaming-group" | "subscription" | "watch-party";
  action?: "created" | "updated" | "deleted" | "changed" | "completed";
  data?: unknown;
}

export type RealtimeUpdate = ContentUpdate | CompanionRealtimeUpdate | ChatRealtimeUpdate | AccountRealtimeUpdate;

type ConnectionStatus = "connected" | "connecting" | "disconnected" | "error";
type SharedSubscriber = {
  channels: Set<string>;
  onError: (error: Error) => void;
  onStatus: (status: ConnectionStatus) => void;
  onUpdate: (update: RealtimeUpdate) => void;
};

export const MAX_RECONNECT_ATTEMPTS = 5;
export const RECONNECT_BASE_DELAY_MS = 1_000;
export const RECONNECT_MAX_DELAY_MS = 30_000;

/** Returns a deterministic, bounded exponential reconnect delay. */
export function getReconnectDelayMs(attempt: number) {
  const normalizedAttempt = Math.max(1, Math.floor(attempt));
  return Math.min(RECONNECT_MAX_DELAY_MS, RECONNECT_BASE_DELAY_MS * 2 ** (normalizedAttempt - 1));
}

const CONTENT_CHANNELS: Record<ContentUpdate["type"], string> = {
  track: "tracks",
  video: "videos",
  podcast: "podcasts",
  playlist: "playlists",
  activity: "activity",
  notification: "notification",
};

/**
 * One browser session owns one authenticated socket. Mounted subscribers reference-count
 * channels, so an unmount cannot unsubscribe another page from the same private channel.
 */
class SharedRealtimeConnection {
  private readonly subscribers = new Map<number, SharedSubscriber>();
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private socket: WebSocket | null = null;

  register(id: number, subscriber: SharedSubscriber) {
    const newlyRequired = [...subscriber.channels].filter(channel => !this.isChannelRequired(channel));
    this.subscribers.set(id, subscriber);
    this.connect();
    if (this.socket?.readyState === WebSocket.OPEN) newlyRequired.forEach(channel => this.send("subscribe", channel));
  }

  unregister(id: number) {
    const subscriber = this.subscribers.get(id);
    if (!subscriber) return;
    this.subscribers.delete(id);
    for (const channel of subscriber.channels) {
      if (!this.isChannelRequired(channel)) this.send("unsubscribe", channel);
    }
    if (this.subscribers.size === 0) this.close();
  }

  addChannel(id: number, channel: string) {
    const subscriber = this.subscribers.get(id);
    if (!subscriber || subscriber.channels.has(channel)) return;
    const alreadyRequired = this.isChannelRequired(channel);
    subscriber.channels.add(channel);
    this.connect();
    if (!alreadyRequired) this.send("subscribe", channel);
  }

  removeChannel(id: number, channel: string) {
    const subscriber = this.subscribers.get(id);
    if (!subscriber || !subscriber.channels.delete(channel)) return;
    if (!this.isChannelRequired(channel)) this.send("unsubscribe", channel);
  }

  private isChannelRequired(channel: string) {
    return [...this.subscribers.values()].some(subscriber => subscriber.channels.has(channel));
  }

  private notifyStatus(status: ConnectionStatus) {
    this.subscribers.forEach(subscriber => subscriber.onStatus(status));
  }

  private connect() {
    if (this.subscribers.size === 0 || this.socket || typeof window === "undefined") return;
    this.notifyStatus("connecting");
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}/api/ws`);
    this.socket = socket;

    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.reconnectAttempts = 0;
      this.notifyStatus("connected");
      const channels = new Set<string>();
      this.subscribers.forEach(subscriber => subscriber.channels.forEach(channel => channels.add(channel)));
      channels.forEach(channel => this.send("subscribe", channel));
    };

    socket.onmessage = event => {
      try {
        const received = JSON.parse(event.data) as { type?: string; data?: RealtimeUpdate } | RealtimeUpdate;
        const isEnvelope = "type" in received && (received.type === "update" || received.type === "user-update") && received.data;
        const update = isEnvelope ? received.data : received;
        this.subscribers.forEach(subscriber => subscriber.onUpdate(update as RealtimeUpdate));
      } catch (error) {
        console.error("[Realtime] Failed to parse update:", error);
      }
    };

    socket.onerror = () => {
      this.notifyStatus("error");
      this.subscribers.forEach(subscriber => subscriber.onError(new Error("WebSocket connection error")));
    };

    socket.onclose = () => {
      if (this.socket === socket) this.socket = null;
      if (this.subscribers.size === 0) {
        this.notifyStatus("disconnected");
        return;
      }
      if (this.reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
        this.notifyStatus("error");
        this.subscribers.forEach(subscriber => subscriber.onError(new Error("WebSocket reconnection limit reached")));
        return;
      }
      this.reconnectAttempts += 1;
      this.notifyStatus("connecting");
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        this.connect();
      }, getReconnectDelayMs(this.reconnectAttempts));
    };
  }

  private send(type: "subscribe" | "unsubscribe", channel: string) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify({ type, channel }));
  }

  private close() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    const socket = this.socket;
    this.socket = null;
    socket?.close();
    this.notifyStatus("disconnected");
  }
}

const sharedRealtimeConnection = new SharedRealtimeConnection();
let nextSubscriberId = 1;

interface SubscriptionOptions {
  channels: readonly string[];
  onUpdate?: (update: RealtimeUpdate) => void;
  onError?: (error: Error) => void;
  enabled?: boolean;
}

/** Uses the shared authenticated socket while keeping each mounted query subscription independent. */
export function useRealtimeSubscription(options: SubscriptionOptions) {
  const { channels, onUpdate, onError, enabled = true } = options;
  const subscriberId = useRef(nextSubscriberId++).current;
  const registered = useRef(false);
  const onUpdateRef = useRef(onUpdate);
  const onErrorRef = useRef(onError);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const channelKey = channels.join("|");
  const stableChannels = useMemo(() => (channelKey ? channelKey.split("|") : []), [channelKey]);

  useEffect(() => { onUpdateRef.current = onUpdate; }, [onUpdate]);
  useEffect(() => { onErrorRef.current = onError; }, [onError]);

  const disconnect = useCallback(() => {
    sharedRealtimeConnection.unregister(subscriberId);
    registered.current = false;
    setStatus("disconnected");
  }, [subscriberId]);

  useEffect(() => {
    if (!enabled) {
      disconnect();
      return undefined;
    }
    sharedRealtimeConnection.register(subscriberId, {
      channels: new Set(stableChannels),
      onUpdate: update => onUpdateRef.current?.(update),
      onError: error => onErrorRef.current?.(error),
      onStatus: setStatus,
    });
    registered.current = true;
    return disconnect;
  }, [disconnect, enabled, stableChannels, subscriberId]);

  const subscribe = useCallback((channel: string) => {
    if (registered.current) sharedRealtimeConnection.addChannel(subscriberId, channel);
  }, [subscriberId]);

  const unsubscribe = useCallback((channel: string) => {
    if (registered.current) sharedRealtimeConnection.removeChannel(subscriberId, channel);
  }, [subscriberId]);

  return { status, isConnected: status === "connected", subscribe, unsubscribe, disconnect };
}

export function useContentUpdates(contentType: ContentUpdate["type"], onUpdate?: (data: unknown) => void) {
  const handleUpdate = useCallback((update: RealtimeUpdate) => {
    if (update.type === contentType) onUpdate?.(update.data);
  }, [contentType, onUpdate]);
  return useRealtimeSubscription({ channels: [CONTENT_CHANNELS[contentType]], onUpdate: handleUpdate });
}

export function useMultipleContentUpdates(contentTypes: readonly ContentUpdate["type"][], onUpdate?: (update: RealtimeUpdate) => void) {
  return useRealtimeSubscription({ channels: contentTypes.map(contentType => CONTENT_CHANNELS[contentType]), onUpdate });
}

export function useUserNotifications(userId: number | null, onNotification?: (data: unknown) => void) {
  const handleUpdate = useCallback((update: RealtimeUpdate) => {
    if (update.type === "notification") onNotification?.(update.data);
  }, [onNotification]);
  return useRealtimeSubscription({ channels: userId ? [`user:${userId}`] : [], onUpdate: handleUpdate, enabled: Boolean(userId) });
}
