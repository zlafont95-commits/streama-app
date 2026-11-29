/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

describe("server infrastructure production boundary", () => {
  it("keeps license validation unavailable instead of constructing a mock entitlement", () => {
    const middleware = read("server/_core/licenseEnforcementMiddleware.ts");
    expect(middleware).toContain("persisted licensing system is configured");
    expect(middleware).not.toContain("mockLicense");
    expect(middleware).not.toContain("Simulate license lookup");
  });

  it("keeps realtime search provider data unavailable until licensed integrations exist", () => {
    const router = read("server/routers/realtimeSearch.ts");
    expect(router).toContain("Realtime provider search is unavailable");
    expect(router).toContain("available: false");
    expect(existsSync(resolve(root, "server/services/realtimeSearchEngine.ts"))).toBe(false);
  });

  it("does not emit fabricated trending or leaderboard records over websockets", () => {
    const emitters = read("server/websocket/eventEmitters.ts");
    expect(emitters).not.toContain("TrendingEventEmitter");
    expect(emitters).not.toContain("LeaderboardEventEmitter");
    expect(emitters).not.toContain("Math.random");
    expect(emitters).not.toContain("via.placeholder.com");
  });

  it("uses a cryptographic opaque identifier for websocket connections", () => {
    const wsServer = read("server/websocket/wsServer.ts");
    expect(wsServer).toContain('import { randomUUID } from "crypto"');
    expect(wsServer).toContain("return `client_${randomUUID()}`");
    expect(wsServer).not.toContain("Math.random");
  });

  it("handles deployment and local shutdown signals through one idempotent teardown path", () => {
    const entrypoint = read("server/_core/index.ts");

    expect(entrypoint).toContain("let isShuttingDown = false;");
    expect(entrypoint).toContain("if (isShuttingDown) return;");
    expect(entrypoint).toContain("process.once('SIGTERM'");
    expect(entrypoint).toContain("process.once('SIGINT'");
    expect(entrypoint).toContain("shutdownWebSocket();");
    expect(entrypoint).toContain("shutdownEventEmitters();");
  });

  it("exposes a non-cached public health endpoint without provider or account details", () => {
    const entrypoint = read("server/_core/index.ts");

    expect(entrypoint).toContain('app.get("/healthz"');
    expect(entrypoint).toContain('res.setHeader("Cache-Control", "no-store")');
    expect(entrypoint).toContain('res.status(200).json({ status: "ok" })');
  });

  it("caches only fingerprinted build assets while keeping the application shell fresh", () => {
    const staticServer = read("server/_core/vite.ts");

    expect(staticServer).toContain("index: false");
    expect(staticServer).toContain('filePath.includes(`${path.sep}assets${path.sep}`)');
    expect(staticServer).toContain('"public, max-age=31536000, immutable"');
    expect(staticServer).toContain('res.setHeader("Cache-Control", "no-cache")');
  });
});
