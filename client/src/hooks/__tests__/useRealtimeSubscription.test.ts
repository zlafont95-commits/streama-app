import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import {
  getReconnectDelayMs,
  MAX_RECONNECT_ATTEMPTS,
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_DELAY_MS,
  useRealtimeSubscription,
  useContentUpdates,
  useUserNotifications,
} from '../useRealtimeSubscription';

describe('realtime reconnect policy', () => {
  it('uses one-based exponential backoff bounded by the shared reconnect cap', () => {
    expect(getReconnectDelayMs(1)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(2)).toBe(RECONNECT_BASE_DELAY_MS * 2);
    expect(getReconnectDelayMs(3)).toBe(RECONNECT_BASE_DELAY_MS * 4);
    expect(getReconnectDelayMs(MAX_RECONNECT_ATTEMPTS)).toBe(RECONNECT_BASE_DELAY_MS * 16);
  });

  it('normalizes invalid attempt counts and never exceeds the maximum delay', () => {
    expect(getReconnectDelayMs(0)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(-4)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(Number.POSITIVE_INFINITY)).toBe(RECONNECT_MAX_DELAY_MS);
  });
});

describe('useRealtimeSubscription', () => {
  let mockWebSocket: any;
  let WebSocketSpy: any;

  beforeEach(() => {
    mockWebSocket = {
      send: vi.fn(),
      close: vi.fn(),
      readyState: WebSocket.OPEN,
      onopen: null,
      onmessage: null,
      onerror: null,
      onclose: null,
    };

    WebSocketSpy = vi.spyOn(global, 'WebSocket' as any).mockImplementation(() => mockWebSocket);
  });

  afterEach(() => {
    WebSocketSpy.mockRestore();
  });

  it('should connect to WebSocket on mount', () => {
    renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks'],
        enabled: true,
      })
    );

    expect(WebSocketSpy).toHaveBeenCalled();
  });

  it('should subscribe to channels on connect', async () => {
    renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks', 'videos'],
        enabled: true,
      })
    );

    await waitFor(() => {
      if (mockWebSocket.onopen) {
        mockWebSocket.onopen();
      }
    });

    expect(mockWebSocket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'subscribe',
        channel: 'tracks',
      })
    );

    expect(mockWebSocket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'subscribe',
        channel: 'videos',
      })
    );
  });

  it('should call onUpdate when receiving messages', async () => {
    const onUpdate = vi.fn();

    renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks'],
        onUpdate,
        enabled: true,
      })
    );

    const testUpdate = {
      type: 'track',
      action: 'created',
      data: { id: 1, title: 'Test Track' },
      timestamp: new Date(),
    };

    await waitFor(() => {
      if (mockWebSocket.onmessage) {
        mockWebSocket.onmessage({
          data: JSON.stringify(testUpdate),
        });
      }
    });

    expect(onUpdate).toHaveBeenCalledWith(testUpdate);
  });

  it('should handle connection errors', async () => {
    const onError = vi.fn();

    renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks'],
        onError,
        enabled: true,
      })
    );

    await waitFor(() => {
      if (mockWebSocket.onerror) {
        mockWebSocket.onerror(new Error('Connection failed'));
      }
    });

    expect(onError).toHaveBeenCalled();
  });

  it('should disconnect on unmount', () => {
    const { unmount } = renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks'],
        enabled: true,
      })
    );

    unmount();

    expect(mockWebSocket.close).toHaveBeenCalled();
  });

  it('reuses one authenticated connection while reference-counting subscriptions across mounted consumers', async () => {
    const first = renderHook(() => useRealtimeSubscription({ channels: ['tracks'], enabled: true }));
    const second = renderHook(() => useRealtimeSubscription({ channels: ['videos'], enabled: true }));

    expect(WebSocketSpy).toHaveBeenCalledTimes(1);
    await waitFor(() => { if (mockWebSocket.onopen) mockWebSocket.onopen(); });
    expect(mockWebSocket.send).toHaveBeenCalledWith(JSON.stringify({ type: 'subscribe', channel: 'tracks' }));
    expect(mockWebSocket.send).toHaveBeenCalledWith(JSON.stringify({ type: 'subscribe', channel: 'videos' }));

    first.unmount();
    expect(mockWebSocket.close).not.toHaveBeenCalled();
    second.unmount();
    expect(mockWebSocket.close).toHaveBeenCalledTimes(1);
  });

  it('should not connect when disabled', () => {
    renderHook(() =>
      useRealtimeSubscription({
        channels: ['tracks'],
        enabled: false,
      })
    );

    expect(WebSocketSpy).not.toHaveBeenCalled();
  });
});

describe('useContentUpdates', () => {
  let mockWebSocket: any;
  let WebSocketSpy: any;

  beforeEach(() => {
    mockWebSocket = {
      send: vi.fn(),
      close: vi.fn(),
      readyState: WebSocket.OPEN,
      onopen: null,
      onmessage: null,
      onerror: null,
      onclose: null,
    };

    WebSocketSpy = vi.spyOn(global, 'WebSocket' as any).mockImplementation(() => mockWebSocket);
  });

  afterEach(() => {
    WebSocketSpy.mockRestore();
  });

  it('should filter updates by content type', async () => {
    const onUpdate = vi.fn();

    renderHook(() => useContentUpdates('track', onUpdate));

    const trackUpdate = {
      type: 'track',
      action: 'created',
      data: { id: 1, title: 'Test Track' },
      timestamp: new Date(),
    };

    const videoUpdate = {
      type: 'video',
      action: 'created',
      data: { id: 1, title: 'Test Video' },
      timestamp: new Date(),
    };

    await waitFor(() => {
      if (mockWebSocket.onmessage) {
        mockWebSocket.onmessage({ data: JSON.stringify(trackUpdate) });
        mockWebSocket.onmessage({ data: JSON.stringify(videoUpdate) });
      }
    });

    expect(onUpdate).toHaveBeenCalledTimes(1);
    expect(onUpdate).toHaveBeenCalledWith(trackUpdate.data);
  });
});

describe('useUserNotifications', () => {
  let mockWebSocket: any;
  let WebSocketSpy: any;

  beforeEach(() => {
    mockWebSocket = {
      send: vi.fn(),
      close: vi.fn(),
      readyState: WebSocket.OPEN,
      onopen: null,
      onmessage: null,
      onerror: null,
      onclose: null,
    };

    WebSocketSpy = vi.spyOn(global, 'WebSocket' as any).mockImplementation(() => mockWebSocket);
  });

  afterEach(() => {
    WebSocketSpy.mockRestore();
  });

  it('should subscribe to user-specific channel', async () => {
    renderHook(() => useUserNotifications(123));

    await waitFor(() => {
      if (mockWebSocket.onopen) {
        mockWebSocket.onopen();
      }
    });

    expect(mockWebSocket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'subscribe',
        channel: 'user:123',
      })
    );
  });

  it('should not connect when userId is null', () => {
    renderHook(() => useUserNotifications(null));

    expect(WebSocketSpy).not.toHaveBeenCalled();
  });

  it('should call onNotification for notification updates', async () => {
    const onNotification = vi.fn();

    renderHook(() => useUserNotifications(123, onNotification));

    const notification = {
      type: 'notification',
      action: 'created',
      data: { id: 1, message: 'Test notification' },
      timestamp: new Date(),
    };

    await waitFor(() => {
      if (mockWebSocket.onmessage) {
        mockWebSocket.onmessage({
          data: JSON.stringify(notification),
        });
      }
    });

    expect(onNotification).toHaveBeenCalledWith(notification.data);
  });
});
