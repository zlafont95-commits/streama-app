/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const rootRouter = readFileSync(resolve(root, "server/routers.ts"), "utf8");

describe("cross-app external-token production boundary", () => {
  it("does not retain the unmounted client-token router", () => {
    expect(existsSync(resolve(root, "server/routers/crossapp.ts"))).toBe(false);
    expect(rootRouter).not.toContain("crossApp:");
    expect(rootRouter).not.toContain("crossAppRouter");
  });
});
