/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../../..");
const serviceWorker = readFileSync(resolve(root, "client/public/service-worker.js"), "utf8");
const serviceWorkerHook = readFileSync(resolve(root, "client/src/hooks/useServiceWorker.ts"), "utf8");
const capacitorConfig = readFileSync(resolve(root, "capacitor.config.ts"), "utf8");
const androidManifest = readFileSync(resolve(root, "android/app/src/main/AndroidManifest.xml"), "utf8");
const iosInfo = readFileSync(resolve(root, "ios/App/App/Info.plist"), "utf8");

describe("native and offline production boundary", () => {
  it("does not cache authenticated API responses or simulate background mutation replay", () => {
    const apiBranch = serviceWorker.split("// Cache-first strategy for static assets")[0];
    expect(serviceWorker).toContain("Never cache authenticated API responses");
    expect(apiBranch).not.toContain("caches.match(request)");
    expect(apiBranch).not.toContain("event.respondWith");
    expect(serviceWorker).not.toContain("event.addEventListener('sync'");
    expect(serviceWorker).not.toContain("async function syncData");
  });

  it("blocks Android mixed content and avoids sample notification metadata", () => {
    expect(capacitorConfig).toContain("allowMixedContent: false");
    expect(capacitorConfig).not.toContain("ic_stat_icon_config_sample");
    expect(capacitorConfig).not.toContain("beep.wav");
  });

  it("keeps native transport, backup, and privacy-use metadata release-safe", () => {
    expect(androidManifest).toContain('android:allowBackup="false"');
    expect(androidManifest).toContain('android:usesCleartextTraffic="false"');
    ["NSCameraUsageDescription", "NSMicrophoneUsageDescription", "NSPhotoLibraryUsageDescription", "NSPhotoLibraryAddUsageDescription"].forEach(key => expect(iosInfo).toContain(key));
  });

  it("uses browser lifecycle events for service-worker updates without an in-process polling timer", () => {
    expect(serviceWorkerHook).not.toContain("setInterval(");
    expect(serviceWorkerHook).not.toContain("registration.update()");
    expect(serviceWorkerHook).toContain("registration.addEventListener('updatefound', handleUpdateFound)");
    expect(serviceWorkerHook).toContain("navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)");
    expect(serviceWorkerHook).toContain("registration.removeEventListener('updatefound', handleUpdateFound)");
  });
});
