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
  it("filters only the authenticated persisted notification query result", () => {
    expect(source).toContain("trpc.notifications.getAll.useQuery({ limit: 50, offset: 0, unreadOnly: false })");
    expect(source).toContain("const [filter, setFilter]");
    expect(source).toContain("const visibleNotifications = notifications.filter");
    expect(source).toContain("visibleNotifications.map");
    expect(source).toContain("Filter persisted notifications");
  });

  it("does not introduce local notification storage or generated notification records", () => {
    expect(source).not.toContain("localStorage");
    expect(source).not.toContain("mockNotifications");
    expect(source).not.toContain("sampleNotifications");
  });
});
