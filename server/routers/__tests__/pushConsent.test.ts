/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("push provider deployment boundary", () => {
  it("does not ship a browser-local consent service", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/services/pushNotificationService.ts"))).toBe(false);
  });

  it("keeps the mounted control page unavailable until server-owned delivery is configured", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/pages/PushNotifications.tsx"), "utf8");
    expect(source).toContain("secure server-owned provider");
    expect(source).not.toContain("Notification.requestPermission");
    expect(source).not.toContain("localStorage");
  });
});
