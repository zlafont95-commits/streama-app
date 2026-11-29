/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * Unauthorized use, copying, modification, distribution, or commercial exploitation is prohibited.
 */

import { useCallback, useRef, useState } from "react";
import { useLocation } from "wouter";
import type { TouchEvent as ReactTouchEvent } from "react";

export const SWIPE_NAVIGATION_ROUTES = [
  "/",
  "/discover",
  "/music",
  "/videos",
  "/podcasts",
  "/playlists",
  "/social-feed",
  "/messages",
  "/points",
  "/companion",
  "/settings",
] as const;

export type SwipeDirection = "left" | "right";

type GestureStart = {
  x: number;
  y: number;
  startedAt: number;
};

const EXCLUDED_GESTURE_SELECTOR = [
  "input",
  "textarea",
  "select",
  "button",
  "a",
  "[contenteditable='true']",
  "[role='button']",
  "[data-swipe-navigation-exclude]",
  "[data-slot='carousel']",
  "[data-slot='carousel-content']",
  "[data-radix-scroll-area-viewport]",
].join(", ");

export const SWIPE_DISTANCE_PX = 72;
export const SWIPE_MAX_DURATION_MS = 900;
export const SWIPE_EDGE_GUARD_PX = 24;

export function getSwipeDestination(location: string, direction: SwipeDirection): string | null {
  const currentIndex = SWIPE_NAVIGATION_ROUTES.indexOf(location as (typeof SWIPE_NAVIGATION_ROUTES)[number]);
  if (currentIndex === -1) return null;

  const destinationIndex = direction === "left" ? currentIndex + 1 : currentIndex - 1;
  return SWIPE_NAVIGATION_ROUTES[destinationIndex] ?? null;
}

export function isSwipeNavigationExcluded(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(EXCLUDED_GESTURE_SELECTOR));
}

export function shouldCommitSwipe({
  deltaX,
  deltaY,
  durationMs,
}: {
  deltaX: number;
  deltaY: number;
  durationMs: number;
}): boolean {
  return (
    Math.abs(deltaX) >= SWIPE_DISTANCE_PX &&
    Math.abs(deltaX) > Math.abs(deltaY) * 1.35 &&
    durationMs <= SWIPE_MAX_DURATION_MS
  );
}

export function useSwipeNavigation() {
  const [location, setLocation] = useLocation();
  const [swipeDirection, setSwipeDirection] = useState<SwipeDirection | null>(null);
  const gestureStart = useRef<GestureStart | null>(null);
  const resetTimer = useRef<number | null>(null);

  const clearGesture = useCallback(() => {
    gestureStart.current = null;
  }, []);

  const onTouchStart = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      if (event.touches.length !== 1 || getSwipeDestination(location, "left") === null && getSwipeDestination(location, "right") === null) {
        clearGesture();
        return;
      }

      const touch = event.touches[0];
      const viewportWidth = window.innerWidth;
      if (
        isSwipeNavigationExcluded(event.target) ||
        touch.clientX <= SWIPE_EDGE_GUARD_PX ||
        touch.clientX >= viewportWidth - SWIPE_EDGE_GUARD_PX
      ) {
        clearGesture();
        return;
      }

      gestureStart.current = {
        x: touch.clientX,
        y: touch.clientY,
        startedAt: performance.now(),
      };
    },
    [clearGesture, location],
  );

  const onTouchEnd = useCallback(
    (event: ReactTouchEvent<HTMLElement>) => {
      const start = gestureStart.current;
      clearGesture();
      if (!start || event.changedTouches.length !== 1 || isSwipeNavigationExcluded(event.target)) return;

      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;
      if (!shouldCommitSwipe({ deltaX, deltaY, durationMs: performance.now() - start.startedAt })) return;

      const direction: SwipeDirection = deltaX < 0 ? "left" : "right";
      const destination = getSwipeDestination(location, direction);
      if (!destination) return;

      setSwipeDirection(direction);
      setLocation(destination);
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setSwipeDirection(null), 220);
    },
    [clearGesture, location, setLocation],
  );

  const onTouchCancel = useCallback(() => clearGesture(), [clearGesture]);

  return {
    swipeDirection,
    onTouchStart,
    onTouchEnd,
    onTouchCancel,
    canSwipe: getSwipeDestination(location, "left") !== null || getSwipeDestination(location, "right") !== null,
  };
}
