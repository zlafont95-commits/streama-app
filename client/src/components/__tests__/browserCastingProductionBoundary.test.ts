/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const hook = readFileSync(resolve(process.cwd(), "client/src/hooks/useBrowserCasting.ts"), "utf8");
const page = readFileSync(resolve(process.cwd(), "client/src/pages/Casting.tsx"), "utf8");

describe("browser casting production boundary", () => {
  it("uses browser-provided remote playback and AirPlay controls without claiming discovery or a connected receiver", () => {
    expect(hook).toContain("requestRemotePlayback");
    expect(hook).toContain("remote.prompt()");
    expect(hook).toContain("requestAirPlay");
    expect(hook).toContain("webkitShowPlaybackTargetPicker");
    expect(hook).toContain("configured Google Cast sender/receiver integration");
    expect(page).toContain("does not scan networks, pair devices, retain device identifiers");
    expect(page).toContain("browser reports an active remote playback connection");
  });

  it("keeps Google Cast explicitly unavailable until its sender and receiver are configured", () => {
    expect(page).toContain("Google Cast SDK integration remains unconfigured.");
    expect(page).toContain("will not label a device as Chromecast-connected");
    expect(page).not.toContain("mockDevices");
    expect(page).not.toContain("simulatedCast");
  });
});
