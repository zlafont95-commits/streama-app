/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const page = readFileSync(resolve(root, "client/src/pages/CrossApp.tsx"), "utf8");
const rootRouter = readFileSync(resolve(root, "server/routers.ts"), "utf8");

describe("Cross-App Library production boundary", () => {
  it("does not accept browser-supplied provider tokens or create duplicate cross-service library state", () => {
    expect(page).toContain("Cross-app library is not available yet");
    expect(page).toContain("does not accept provider access tokens from browsers");
    expect(page).toContain('href="/integrations"');
    expect(page).not.toContain("trpc.crossapp");
    expect(page).not.toContain("accessToken");
    expect(rootRouter).not.toContain("crossAppRouter");
    expect(rootRouter).not.toContain("crossapp:");
  });
});
