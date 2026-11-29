/*
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: April 18, 2026
 */

import { useEffect, useRef, useState, useCallback } from 'react';

interface WebSocketMessage {
  type: string;
  channel?: string;
  data?: any;
  clientId?: string;
  timestamp?: string;
}

/**
 * WebSocket connection manager
 */
class WebSocketConnection {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private messageHandlers: Map<string, (data: any) => void> = new Map();
  private isConnecting = false;

  constructor(url: string) {
    this.url = url;
  }

  /**
   * Connect to WebSocket server
   */
  public connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isConnecting) {
        reject(new Error('Connection already in progress'));
        return;
      }

      this.isConnecting = true;

      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('[WebSocket] Connected');
          this.reconnectAttempts = 0;
          this.isConnecting = false;
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('[WebSocket] Failed to parse message:', error);
          }
        };

        this.ws.onerror = (error) => {
          console.error('[WebSocket] Error:', error);
          this.isConnecting = false;
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('[WebSocket] Disconnected');
          this.isConnecting = false;
          this.attemptReconnect();
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(message: WebSocketMessage) {
    const { type, channel, data } = message;

    // Call registered handlers
    if (channel) {
      const handler = this.messageHandlers.get(channel);
      if (handler) {
        handler(data);
      }
    }

    // Call type handlers
    const typeHandler = this.messageHandlers.get(`type:${type}`);
    if (typeHandler) {
      typeHandler(message);
    }
  }

  /**
   * Subscribe to a channel
   */
  public subscribe(channel: string, userId?: number) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'subscribe',
        channel,
        userId,
      }));
    }
  }

  /**
   * Unsubscribe from a channel
   */
  public unsubscribe(channel: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'unsubscribe',
        channel,
      }));
    }
  }

  /**
   * Register message handler
   */
  public onMessage(channel: string, handler: (data: any) => void) {
    this.messageHandlers.set(channel, handler);
  }

  /**
   * Unregister message handler
   */
  public offMessage(channel: string) {
    this.messageHandlers.delete(channel);
  }

  /**
   * Send ping to keep connection alive
   */
  public ping() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'ping' }));
    }
  }

  /**
   * Attempt to reconnect
   */
  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`[WebSocket] Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => this.connect().catch(console.error), this.reconnectDelay);
    } else {
      console.error('[WebSocket] Max reconnection attempts reached');
    }
  }

  /**
   * Check if connected
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Disconnect
   */
  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.messageHandlers.clear();
  }
}

// Global WebSocket connection instance
let wsConnection: WebSocketConnection | null = null;

/**
 * Get or create WebSocket connection
 */
function getWebSocketConnection(): WebSocketConnection {
  if (!wsConnection) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/api/ws`;
    wsConnection = new WebSocketConnection(url);
  }
  return wsConnection;
}

/**
 * Hook for WebSocket connection
 */
export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const wsRef = useRef<WebSocketConnection | null>(null);

  useEffect(() => {
    const ws = getWebSocketConnection();
    wsRef.current = ws;

    if (!ws.isConnected()) {
      ws.connect()
        .then(() => setIsConnected(true))
        .catch((err) => {
          setError(err);
          setIsConnected(false);
        });
    } else {
      setIsConnected(true);
    }

    return () => {
      // Don't disconnect on unmount - keep connection alive
    };
  }, []);

  return {
    isConnected,
    error,
    ws: wsRef.current,
  };
}

/**
 * Hook for subscribing to a WebSocket channel
 */
export function useWebSocketChannel<T = any>(
  channel: string,
  onMessage: (data: T) => void,
  userId?: number
) {
  const { ws, isConnected } = useWebSocket();

  useEffect(() => {
    if (!ws || !isConnected) return;

    ws.subscribe(channel, userId);
    ws.onMessage(channel, onMessage);

    return () => {
      ws.unsubscribe(channel);
      ws.offMessage(channel);
    };
  }, [ws, isConnected, channel, onMessage, userId]);
}

/**
 * Hook for real-time trending updates
 */
export function useWebSocketTrending() {
  const [trending, setTrending] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useWebSocketChannel('trending', (data) => {
    setTrending((prev) => [data, ...prev].slice(0, 10));
    setIsLoading(false);
  });

  return { trending, isLoading };
}

/**
 * Hook for real-time leaderboard updates
 */
export function useWebSocketLeaderboard() {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useWebSocketChannel('leaderboard', (data) => {
    setLeaderboard((prev) => {
      const updated = [...prev];
      const index = updated.findIndex((u) => u.userId === data.userId);
      if (index >= 0) {
        updated[index] = data;
      } else {
        updated.push(data);
      }
      return updated.sort((a, b) => b.points - a.points).slice(0, 20);
    });
    setIsLoading(false);
  });

  return { leaderboard, isLoading };
}

/**
 * Hook for real-time notifications
 */
export function useWebSocketNotifications(userId: number) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useWebSocketChannel(`notifications:${userId}`, (data) => {
    setNotifications((prev) => [data, ...prev].slice(0, 50));
    setIsLoading(false);
  }, userId);

  return { notifications, isLoading };
}

/**
 * Hook for real-time user activity
 */
export function useWebSocketActivity(userId: number) {
  const [activity, setActivity] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useWebSocketChannel(`activity:${userId}`, (data) => {
    setActivity((prev) => [data, ...prev].slice(0, 30));
    setIsLoading(false);
  }, userId);

  return { activity, isLoading };
}

/**
 * Hook for real-time presence
 */
export function useWebSocketPresence() {
  const [onlineUsers, setOnlineUsers] = useState<Map<number, string>>(new Map());

  useWebSocketChannel('presence', (data) => {
    const { userId, status } = data;
    setOnlineUsers((prev) => {
      const updated = new Map(prev);
      if (status === 'offline') {
        updated.delete(userId);
      } else {
        updated.set(userId, status);
      }
      return updated;
    });
  });

  return { onlineUsers };
}

/**
 * Hook for real-time achievements
 */
export function useWebSocketAchievements(userId: number) {
  const [achievements, setAchievements] = useState<any[]>([]);

  useWebSocketChannel(`achievements:${userId}`, (data) => {
    setAchievements((prev) => [data, ...prev]);
  }, userId);

  return { achievements };
}

/**
 * Hook for real-time payments
 */
export function useWebSocketPayments(userId: number) {
  const [payments, setPayments] = useState<any[]>([]);

  useWebSocketChannel(`payments:${userId}`, (data) => {
    setPayments((prev) => [data, ...prev]);
  }, userId);

  return { payments };
}
