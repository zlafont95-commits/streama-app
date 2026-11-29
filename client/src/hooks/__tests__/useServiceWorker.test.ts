/**
 * PROPRIETARY AND CONFIDENTIAL
 * Tests for Service Worker Hook
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useServiceWorker, clearServiceWorkerCache } from '../useServiceWorker';

describe('useServiceWorker', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should detect service worker support', () => {
    const { result } = renderHook(() => useServiceWorker());
    expect(result.current.isSupported).toBe('serviceWorker' in navigator);
  });

  it('should detect online status', () => {
    const { result } = renderHook(() => useServiceWorker());
    expect(result.current.isOnline).toBe(navigator.onLine);
  });

  it('should initialize with correct state', () => {
    const { result } = renderHook(() => useServiceWorker());
    expect(result.current).toMatchObject({
      isSupported: expect.any(Boolean),
      isRegistered: expect.any(Boolean),
      isOnline: expect.any(Boolean),
      hasUpdate: expect.any(Boolean),
    });
  });
});

describe('clearServiceWorkerCache', () => {
  it('should not throw when service worker is not supported', async () => {
    await expect(clearServiceWorkerCache()).resolves.toBeUndefined();
  });
});
