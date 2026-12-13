/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { describe, expect, it } from "vitest";
import { getVisibleFeatureSections } from "../../lib/featureNavigation";
import { NO_FEATURE_ACCESS } from "@shared/featureAccess";

describe("sidebar friend navigation", () => {
  it("exposes the authenticated friend-management route under a clear Friends label", () => {
    const items = getVisibleFeatureSections(NO_FEATURE_ACCESS).flatMap(section => section.items);
    expect(items.find(item => item.id === "friend-sync")).toMatchObject({ label: "Friends", route: "/friend-sync" });
  });
});
