/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("persisted data production boundary inventory", () => {
  it("keeps authenticated account and social feature routes database-backed", () => {
    ["server/routers/userProfile.ts", "server/routers/playlist.ts", "server/routers/chat.ts", "server/routers/groupChat.ts", "server/routers/friendActivity.ts", "server/routers/notifications.ts"].forEach(path => {
      const source = read(path);
      expect(source, `${path} must remain authenticated`).toContain("protectedProcedure");
      expect(source, `${path} must remain database-backed`).toContain("getDb");
    });
  });

  it("keeps unconfigured catalog, licensing, search, and push capabilities explicitly unavailable", () => {
    ["server/routers/musicStreaming.ts", "server/routers/videoStreaming.ts", "server/routers/searchDiscovery.ts", "server/routers/license.ts", "server/routers/realtimeSearch.ts"].forEach(path => {
      expect(read(path), `${path} must publish availability`).toContain("available: false");
    });
    expect(read("client/src/pages/PushNotifications.tsx")).toContain("secure server-owned provider");
  });

  it("keeps provider and real-device feature gates documented without simulated fallback data", () => {
    const boundary = read("PERSISTED_DATA_PRODUCTION_BOUNDARY.md");
    expect(boundary).toContain("PayPal provider verification");
    expect(boundary).toContain("Explicitly unavailable");
    expect(boundary).toContain("real-device two-user validation");
    expect(boundary).not.toContain("mock data");
  });
});
