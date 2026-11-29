/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const unavailableBoundaryRoutes = [
  "server/routers/musicStreaming.ts",
  "server/routers/videoStreaming.ts",
  "server/routers/searchDiscovery.ts",
  "server/routers/realtime.ts",
  "server/routers/social.ts",
  "server/routers/licenseExportImport.ts",
  "server/routers/licenseProtectedFeatures.ts",
] as const;

describe("active server-route audit regression", () => {
  it("keeps production-boundary routes free of mock and demo markers", () => {
    [...unavailableBoundaryRoutes, "server/routers/presence.ts"].forEach(path => {
      const source = readFileSync(resolve(process.cwd(), path), "utf8").toLocaleLowerCase();
      expect(source).not.toContain("demo");
      expect(source).not.toContain("mock");
      expect(source).not.toContain("placeholder");
    });
  });

  it("requires unavailable routes to publish a truthful availability state and presence to enforce consented visibility", () => {
    unavailableBoundaryRoutes.forEach(path => {
      const source = readFileSync(resolve(process.cwd(), path), "utf8");
      expect(source).toContain("available:");
    });
    const presence = readFileSync(resolve(process.cwd(), "server/routers/presence.ts"), "utf8");
    expect(presence).toContain("setVisibility: protectedProcedure");
    expect(presence).toContain("listVisibleFriends: protectedProcedure");
    expect(presence).toContain('eq(userFriendships.status, "accepted")');
  });
});
