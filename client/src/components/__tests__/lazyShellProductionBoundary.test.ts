/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/App.tsx"), "utf8");

describe("lazy application shell production boundary", () => {
  it("keeps route and shell loading fallbacks accessible while routes remain lazily loaded", () => {
    expect(source).toContain('import { lazy, Suspense } from "react"');
    expect(source).toContain('const Home = lazy(() => import("@/pages/Home"))');
    expect(source).toContain('<Suspense fallback={<RouteLoadingFallback />}>');
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain('Preparing Streama…');
  });
});
