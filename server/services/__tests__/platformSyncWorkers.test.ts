/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of Streama, a proprietary music streaming platform.
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * Unauthorized copying, modification, distribution, or commercial use is prohibited
 * without prior written permission from Zachary Lafontaine and a signed license.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const routerPath = resolve(process.cwd(), "server/routers/platformSync.ts");
const workerPath = resolve(process.cwd(), "server/services/platformSyncWorkers.ts");
const routerSource = readFileSync(routerPath, "utf8");

describe("platform synchronization truthfulness boundary", () => {
  it("removes the in-memory platform sync worker", () => {
    expect(existsSync(workerPath)).toBe(false);
  });

  it("does not import an in-memory worker", () => {
    expect(routerSource).not.toContain("platformSyncWorkers");
  });

  it("does not accept browser access tokens", () => {
    expect(routerSource).not.toContain("accessToken");
  });

  it("does not accept browser refresh tokens", () => {
    expect(routerSource).not.toContain("refreshToken");
  });

  it("does not retain provider expiry metadata from browsers", () => {
    expect(routerSource).not.toContain("expiresAt");
  });

  it("declares the supported provider names explicitly", () => {
    expect(routerSource).toContain('z.enum(["spotify", "apple_music", "youtube_music"])');
  });

  it("fails connection attempts before a provider is configured", () => {
    expect(routerSource).toContain("connectPlatform");
    expect(routerSource).toContain("providerConfigurationRequired(`Connecting ${input.platform}`)");
  });

  it("fails disconnection attempts before a provider is configured", () => {
    expect(routerSource).toContain("disconnectPlatform");
    expect(routerSource).toContain("providerConfigurationRequired(`Disconnecting ${input.platform}`)");
  });

  it("fails playlist synchronization before a provider is configured", () => {
    expect(routerSource).toContain("syncPlaylists");
    expect(routerSource).toContain("Playlist synchronization for ${input.platform}");
  });

  it("fails liked-song synchronization before a provider is configured", () => {
    expect(routerSource).toContain("syncLikedSongs");
    expect(routerSource).toContain("Liked-song synchronization for ${input.platform}");
  });

  it("fails listening-history synchronization before a provider is configured", () => {
    expect(routerSource).toContain("syncHistory");
    expect(routerSource).toContain("Listening-history synchronization for ${input.platform}");
  });

  it("fails cross-device synchronization before a provider is configured", () => {
    expect(routerSource).toContain("syncCrossDevice");
    expect(routerSource).toContain('providerConfigurationRequired("Cross-device synchronization")');
  });

  it("returns a truthful unconfigured state for connected-platform listing", () => {
    expect(routerSource).toContain("getConnectedPlatforms");
    expect(routerSource).toContain("availability: unavailableState()");
  });

  it("returns a truthful unconfigured state for user job listing", () => {
    expect(routerSource).toContain("getUserSyncJobs");
    expect(routerSource).toContain("data: [],");
  });

  it("does not expose historical in-memory job state", () => {
    expect(routerSource).not.toContain("getJobStatus");
    expect(routerSource).toContain("getSyncStatus");
  });

  it("has no in-process interval timer", () => {
    expect(routerSource).not.toContain("setInterval");
  });

  it("uses a precondition error instead of a simulated sync result", () => {
    expect(routerSource).toContain('code: "PRECONDITION_FAILED"');
    expect(routerSource).not.toContain("itemsSynced");
  });

  it("requires durable credentials and scheduled execution before provider sync is enabled", () => {
    expect(routerSource).toContain("durable credential storage and scheduled execution");
  });
});
