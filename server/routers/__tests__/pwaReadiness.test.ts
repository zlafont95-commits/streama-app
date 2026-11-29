/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * Static readiness checks ensure the installable PWA assets stay aligned with the manifest.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

type WebManifest = {
  display?: string;
  icons?: Array<{ src: string }>;
  screenshots?: Array<{ src: string }>;
  start_url?: string;
};

describe("PWA production readiness", () => {
  it("references every icon and screenshot through managed static storage", () => {
    const publicDir = resolve(process.cwd(), "client/public");
    const manifest = JSON.parse(readFileSync(resolve(publicDir, "manifest.json"), "utf8")) as WebManifest;
    const assetPaths = [...(manifest.icons ?? []), ...(manifest.screenshots ?? [])].map(asset => asset.src);

    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url).toBe("/");
    expect(assetPaths.length).toBeGreaterThanOrEqual(10);
    for (const assetPath of assetPaths) {
      expect(assetPath.startsWith("/manus-storage/")).toBe(true);
    }
  });

  it("ships and registers the service worker through the application shell", () => {
    const publicDir = resolve(process.cwd(), "client/public");
    const appSource = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");
    const runtimeSource = readFileSync(resolve(process.cwd(), "client/src/components/AppRuntime.tsx"), "utf8");

    expect(existsSync(resolve(publicDir, "sw.js"))).toBe(true);
    expect(appSource).toContain('import AppRuntime from "./components/AppRuntime";');
    expect(runtimeSource).toContain("useServiceWorker");
    expect(runtimeSource).toContain("<ServiceWorkerManager />");
    const hookSource = readFileSync(resolve(process.cwd(), "client/src/hooks/useServiceWorker.ts"), "utf8");
    expect(hookSource).toContain("'/sw.js'");
    const serverSource = readFileSync(resolve(process.cwd(), "server/_core/index.ts"), "utf8");
    expect(serverSource).toContain("registerStorageProxy(app)");
  });

  it("never intercepts or caches authenticated API and tRPC responses", () => {
    const serviceWorkerSource = readFileSync(resolve(process.cwd(), "client/public/sw.js"), "utf8");
    const authenticatedApiGuard = serviceWorkerSource.match(
      /const isAuthenticatedApiRequest[\s\S]*?if \(isAuthenticatedApiRequest\) \{[\s\S]*?\n  \}/,
    )?.[0];

    expect(authenticatedApiGuard).toContain("url.pathname.startsWith('/api/')");
    expect(authenticatedApiGuard).toContain("url.pathname.startsWith('/trpc/')");
    expect(authenticatedApiGuard).toContain("return;");
    expect(authenticatedApiGuard).not.toContain("event.respondWith");
    expect(serviceWorkerSource).toContain("event.respondWith(cacheFirst(request))");
  });

  it("only caches safe GET navigation and static requests", () => {
    const serviceWorkerSource = readFileSync(resolve(process.cwd(), "client/public/sw.js"), "utf8");
    const requestMethodGuard = serviceWorkerSource.match(
      /if \(request\.method !== 'GET'\) \{[\s\S]*?\n  \}/,
    )?.[0];

    expect(requestMethodGuard).toContain("return;");
    expect(requestMethodGuard).not.toContain("event.respondWith");
  });

  it("does not advertise or schedule unimplemented background data synchronization", () => {
    const serviceWorkerSource = readFileSync(resolve(process.cwd(), "client/public/sw.js"), "utf8");
    const hookSource = readFileSync(resolve(process.cwd(), "client/src/hooks/useServiceWorker.ts"), "utf8");

    expect(serviceWorkerSource).not.toContain("addEventListener('sync'");
    expect(serviceWorkerSource).not.toContain("sync-data");
    expect(serviceWorkerSource).not.toContain("syncData()");
    expect(hookSource).not.toContain("requestBackgroundSync");
    expect(hookSource).not.toContain("SyncManager");
  });

  it("cleans asynchronous service-worker listeners if the hook unmounts before registration resolves", () => {
    const hookSource = readFileSync(resolve(process.cwd(), "client/src/hooks/useServiceWorker.ts"), "utf8");

    expect(hookSource).toContain("let didUnmount = false;");
    expect(hookSource).toContain("if (didUnmount) {");
    expect(hookSource).toContain("cleanup?.();");
    expect(hookSource).toContain("didUnmount = true;");
  });
});
