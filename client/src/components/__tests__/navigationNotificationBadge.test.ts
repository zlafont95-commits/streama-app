/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const layout = readFileSync(resolve(import.meta.dirname, "../YouTubeLayout.tsx"), "utf8");

describe("navigation notification badge", () => {
  it("uses the authenticated account-scoped unread count and renders no fabricated count", () => {
    expect(layout).toContain("trpc.notifications.getUnreadCount.useQuery");
    expect(layout).toContain("enabled: isAuthenticated");
    expect(layout).toContain("href=\"/notifications\"");
    expect(layout).toContain("unreadCount > 0");
    expect(layout).toContain("unreadCount > 99 ? '99+' : unreadCount");
    expect(layout).toContain("item.id === 'notifications' && unreadCount > 0");
    expect(layout).toContain("unreadCount={unreadCount}");
  });
});
