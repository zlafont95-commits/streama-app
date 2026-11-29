/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, expect, it } from "vitest";
import {
  getReconnectDelayMs,
  MAX_RECONNECT_ATTEMPTS,
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_DELAY_MS,
} from "../../hooks/useRealtimeSubscription";

describe("realtime reconnect policy", () => {
  it("uses one-based exponential backoff for bounded reconnect attempts", () => {
    expect(getReconnectDelayMs(1)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(2)).toBe(RECONNECT_BASE_DELAY_MS * 2);
    expect(getReconnectDelayMs(3)).toBe(RECONNECT_BASE_DELAY_MS * 4);
    expect(getReconnectDelayMs(MAX_RECONNECT_ATTEMPTS)).toBe(RECONNECT_BASE_DELAY_MS * 16);
  });

  it("normalizes invalid attempts and never exceeds the shared maximum delay", () => {
    expect(getReconnectDelayMs(0)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(-4)).toBe(RECONNECT_BASE_DELAY_MS);
    expect(getReconnectDelayMs(Number.POSITIVE_INFINITY)).toBe(RECONNECT_MAX_DELAY_MS);
  });
});
