/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/ConnectivityHub.tsx"), "utf8");

describe("Connectivity Hub route", () => {
  it("uses authenticated persisted integration records and states the cross-app provider boundary", () => {
    expect(source).toContain("trpc.externalIntegrations.getConnectedApps.useQuery");
    expect(source).toContain("Cross-app catalog and playlist sync require verified provider connections.");
    expect(source).toContain("No services are connected");
    expect(source).not.toContain("trpc.crossapp");
    expect(source).not.toContain("ContentGrid");
    expect(source).not.toContain("via.placeholder.com");
  });
});
