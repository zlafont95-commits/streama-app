/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const castingPage = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/Casting.tsx"), "utf8");
const browserCastingHook = readFileSync(resolve(import.meta.dirname, "../../../client/src/hooks/useBrowserCasting.ts"), "utf8");
const castingRouter = readFileSync(resolve(import.meta.dirname, "../casting.ts"), "utf8");

describe("Browser casting truthful state", () => {
  it("uses browser-native playback target controls instead of inventing Chromecast sessions", () => {
    expect(castingPage).toContain("useBrowserCasting");
    expect(castingPage).toContain("Google Cast SDK integration remains unconfigured");
    expect(castingPage).toContain("Streama has not established a session");
    expect(browserCastingHook).toContain("remote.prompt()");
    expect(browserCastingHook).toContain("webkitShowPlaybackTargetPicker");
    expect(browserCastingHook).toContain("does not claim Chromecast discovery");
  });

  it("does not leave a simulated server-side casting success response available", () => {
    expect(castingRouter).toContain("Casting is initiated only by the browser");
    expect(castingRouter).toContain("does not discover, pair, save, or remotely control casting devices");
    expect(castingRouter).not.toContain('message: `Casting "${input.title}" to device`');
  });
});
