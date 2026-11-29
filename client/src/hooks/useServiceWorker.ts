/**
 * PROPRIETARY AND CONFIDENTIAL
 * This file is part of MusicStream (Streama)
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Service Worker Registration Hook
 */

import { useEffect, useState } from 'react';

export interface ServiceWorkerState {
  isSupported: boolean;
  isRegistered: boolean;
  isOnline: boolean;
  hasUpdate: boolean;
}

export function useServiceWorker(): ServiceWorkerState {
  const [state, setState] = useState<ServiceWorkerState>({
    isSupported: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
    isRegistered: false,
    isOnline: typeof navigator === 'undefined' ? true : navigator.onLine,
    hasUpdate: false,
  });

  useEffect(() => {
    if (!state.isSupported || typeof window === 'undefined' || typeof navigator === 'undefined') return;

    // Development previews must never be held behind a stale worker cache.
    // Remove prior registrations and let Vite serve the current module graph.
    if (import.meta.env.DEV) {
      navigator.serviceWorker.getRegistrations()
        .then(registrations => Promise.all(registrations.map(registration => registration.unregister())))
        .catch(error => console.warn('Service Worker development cleanup failed:', error));
      return;
    }

    // Register service worker
    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register(
          '/sw.js',
          { scope: '/' }
        );

        setState((prev) => ({ ...prev, isRegistered: true }));

        const activateWaitingUpdate = () => {
          if (!registration.waiting || !navigator.serviceWorker.controller) return;
          setState((prev) => ({ ...prev, hasUpdate: true }));
          if (window.confirm('A new version is available. Reload to update?')) {
            registration.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
        };

        const handleUpdateFound = () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed') activateWaitingUpdate();
          });
        };

        const handleControllerChange = () => {
          window.location.reload();
        };

        registration.addEventListener('updatefound', handleUpdateFound);
        navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
        activateWaitingUpdate();

        return () => {
          registration.removeEventListener('updatefound', handleUpdateFound);
          navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
        };
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    };

    let didUnmount = false;
    let unregisterServiceWorkerListeners: (() => void) | undefined;
    registerServiceWorker().then(cleanup => {
      if (didUnmount) {
        cleanup?.();
        return;
      }
      unregisterServiceWorkerListeners = cleanup;
    });

    // Handle online/offline events
    const handleOnline = () => {
      setState((prev) => ({ ...prev, isOnline: true }));
    };

    const handleOffline = () => {
      setState((prev) => ({ ...prev, isOnline: false }));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      didUnmount = true;
      unregisterServiceWorkerListeners?.();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [state.isSupported]);

  return state;
}

/**
 * Clear service worker cache
 */
export async function clearServiceWorkerCache(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const controller = navigator.serviceWorker.controller;
    if (controller) {
      controller.postMessage({ type: 'CLEAR_CACHE' });
    }
  } catch (error) {
    console.error('Failed to clear cache:', error);
  }
}
