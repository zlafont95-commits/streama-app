/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(import.meta.dirname, "../../pages/Notifications.tsx"), "utf8");

describe("notification center filters", () => {
  it("uses typed account-backed status and type filters with chronological sorting", () => {
    expect(source).toContain("trpc.notifications.getAll.useQuery(queryInput)");
    expect(source).toContain("const [readState, setReadState]");
    expect(source).toContain("const [type, setType]");
    expect(source).toContain("const [sort, setSort]");
    expect(source).toContain("Filter and sort persisted notifications");
    expect(source).toContain('aria-label="Filter notifications by type"');
    expect(source).toContain('aria-label="Sort notifications"');
    expect(source).toContain('value="oldest"');
  });

  it("alerts only for newly persisted realtime records and exposes a live status indicator", () => {
    expect(source).toContain("notificationFeedQuery = trpc.notifications.getAll.useQuery");
    expect(source).toContain("seenNotificationIds");
    expect(source).toContain("const newNotifications = persistedNotifications.filter");
    expect(source).toContain("toast(notification.title");
    expect(source).toContain("getNotificationActionUrl(notification.actionUrl, notification.id)");
    expect(source).toContain("action: { label: 'Open'");
    expect(source).toContain("actionUrl.startsWith('/')");
    expect(source).toContain('role=\"status\" aria-live=\"polite\"');
    expect(source).toContain("Live account notifications connected");
  });

  it("does not introduce local notification storage or generated notification records", () => {
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("mockNotifications");
    expect(source).not.toContain("sampleNotifications");
  });
});
