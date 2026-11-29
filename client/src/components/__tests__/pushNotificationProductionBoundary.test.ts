/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
describe("push notification production boundary", () => {
  it("does not mount browser-local preference or test-delivery controls", () => {
    const page = readFileSync(resolve(process.cwd(), "client/src/pages/PushNotifications.tsx"), "utf8");
    expect(page).toContain("secure server-owned provider");
    expect(page).toContain("persisted device subscriptions");
    expect(page).toContain("No device subscription has been created");
    expect(page).not.toContain("pushNotificationService");
    expect(page).not.toContain("requestMarketingPushPermission");
    expect(page).not.toContain("Send a test");
    expect(page).not.toContain("localStorage");
  });

  it("does not retain the browser-local push service", () => {
    expect(existsSync(resolve(process.cwd(), "client/src/services/pushNotificationService.ts"))).toBe(false);
  });
});
