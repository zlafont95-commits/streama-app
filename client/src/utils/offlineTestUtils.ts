/**
 * PROPRIETARY AND CONFIDENTIAL
 * Offline Testing Utilities
 */

import { vi } from 'vitest';

/**
 * Simulate offline mode for testing
 */
export function simulateOffline(): void {
  try {
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: false,
    });
  } catch (e) {
    // Fallback for environments where navigator.onLine is read-only
  }

  window.dispatchEvent(new Event('offline'));
}

/**
 * Simulate online mode for testing
 */
export function simulateOnline(): void {
  try {
    Object.defineProperty(navigator, 'onLine', {
      writable: true,
      value: true,
    });
  } catch (e) {
    // Fallback for environments where navigator.onLine is read-only
  }

  window.dispatchEvent(new Event('online'));
}

/**
 * Mock fetch to simulate network failures
 */
export function mockFetchFailure(): void {
  global.fetch = vi.fn(() => Promise.reject(new Error('Network error')));
}

/**
 * Mock fetch to simulate successful responses
 */
export function mockFetchSuccess(data: any): void {
  global.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve(data),
    } as Response)
  );
}

/**
 * Clear all caches for testing
 */
export async function clearAllCaches(): Promise<void> {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames.map((name) => caches.delete(name)));
  }
}

/**
 * Get cached data
 */
export async function getCachedData(key: string): Promise<any> {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const response = await cache.match(key);
      if (response) {
        return response.json();
      }
    }
  }
  return null;
}

/**
 * Check if data is cached
 */
export async function isCached(key: string): Promise<boolean> {
  if ('caches' in window) {
    const cacheNames = await caches.keys();
    for (const cacheName of cacheNames) {
      const cache = await caches.open(cacheName);
      const response = await cache.match(key);
      if (response) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Simulate slow network
 */
export function simulateSlowNetwork(delayMs: number = 3000): void {
  const originalFetch = global.fetch;
  (global.fetch as any) = vi.fn((input: any, init: any) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(originalFetch(input, init));
      }, delayMs);
    });
  });
}

/**
 * Restore normal network
 */
export function restoreNetwork(): void {
  vi.clearAllMocks();
}

/**
 * Test offline page rendering
 */
export function testOfflinePageRendering(): boolean {
  const offlineIndicator = document.querySelector('[data-testid="offline-indicator"]');
  return offlineIndicator !== null;
}

/**
 * Test online page rendering
 */
export function testOnlinePageRendering(): boolean {
  const offlineIndicator = document.querySelector('[data-testid="offline-indicator"]');
  return offlineIndicator === null;
}

/**
 * Wait for service worker registration
 */
export async function waitForServiceWorkerRegistration(
  timeout: number = 5000
): Promise<ServiceWorkerRegistration | null> {
  if (!('serviceWorker' in navigator)) {
    return null;
  }

  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        return registration;
      }
    } catch (error) {
      // Continue waiting
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  return null;
}

/**
 * Unregister all service workers
 */
export async function unregisterAllServiceWorkers(): Promise<void> {
  if ('serviceWorker' in navigator) {
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map((reg) => reg.unregister()));
  }
}
