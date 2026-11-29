/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const router = readFileSync(resolve(root, "server/routers/userProfile.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/Settings.tsx"), "utf8");

describe("settings realtime production boundary", () => {
  it("emits a private mutation marker only after persisted preference or privacy writes", () => {
    expect(router).toContain("function emitSettingsInvalidation");
    expect(router).toContain('type: "settings"');
    expect(router).toContain('data: { source: "account_preferences" }');
    expect(router).toContain("emitSettingsInvalidation(ctx.user.id);");
    expect(router).not.toContain("data: { preferences:");
  });

  it("refreshes authenticated settings queries from private events without polling", () => {
    expect(page).toContain("useRealtimeSubscription({ channels: [], onUpdate: refreshSettings })");
    expect(page).toContain("utils.userProfile.getPreferences.invalidate()");
    expect(page).toContain("utils.userProfile.getPrivacySettings.invalidate()");
    expect(page).not.toContain("refetchInterval");
  });
});
