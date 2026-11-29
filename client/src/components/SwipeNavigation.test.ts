/**
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { describe, expect, it } from "vitest";
import {
  getSwipeDestination,
  shouldCommitSwipe,
  SWIPE_DISTANCE_PX,
  SWIPE_NAVIGATION_ROUTES,
} from "@/hooks/useSwipeNavigation";

describe("swipe navigation", () => {
  it("uses a deliberate primary-destination sequence with no duplicate routes", () => {
    expect(SWIPE_NAVIGATION_ROUTES).toEqual([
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
    ]);
    expect(new Set(SWIPE_NAVIGATION_ROUTES).size).toBe(SWIPE_NAVIGATION_ROUTES.length);
  });

  it("moves one primary destination in the expected direction without wrapping", () => {
    expect(getSwipeDestination("/music", "left")).toBe("/videos");
    expect(getSwipeDestination("/music", "right")).toBe("/discover");
    expect(getSwipeDestination("/", "right")).toBeNull();
    expect(getSwipeDestination("/settings", "left")).toBeNull();
    expect(getSwipeDestination("/checkout", "left")).toBeNull();
  });

  it("commits only deliberate horizontal gestures", () => {
    expect(shouldCommitSwipe({ deltaX: SWIPE_DISTANCE_PX, deltaY: 8, durationMs: 280 })).toBe(true);
    expect(shouldCommitSwipe({ deltaX: SWIPE_DISTANCE_PX - 1, deltaY: 0, durationMs: 280 })).toBe(false);
    expect(shouldCommitSwipe({ deltaX: 90, deltaY: 82, durationMs: 280 })).toBe(false);
    expect(shouldCommitSwipe({ deltaX: -96, deltaY: 10, durationMs: 901 })).toBe(false);
  });
});
