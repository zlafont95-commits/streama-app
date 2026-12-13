/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * This regression test protects route-level code splitting in the application shell.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const appSourcePath = resolve(process.cwd(), "client/src/App.tsx");

describe("application route loading", () => {
  it("lazy-loads feature pages instead of eagerly importing them into the entry bundle", () => {
    const source = readFileSync(appSourcePath, "utf8");
    const lazyRouteImports = source.match(/lazy\(\(\) => import\(/g) ?? [];

    expect(lazyRouteImports.length).toBeGreaterThanOrEqual(60);
    expect(source).toContain("<Suspense fallback={<RouteLoadingFallback />}> ".trim());
  });

  it("includes an accessible loading fallback while a route chunk is requested", () => {
    const source = readFileSync(appSourcePath, "utf8");

    expect(source).toContain('aria-busy="true"');
    expect(source).toContain('aria-live="polite"');
    expect(source).toContain("Loading Streama…");
  });

  it("mounts the shared runtime directly so the application cannot remain behind an artificial preparation gate", () => {
    const source = readFileSync(appSourcePath, "utf8");

    expect(source).toContain('import AppRuntime from "./components/AppRuntime";');
    expect(source).toContain("<PageTransition>");
    expect(source).toContain("<Router />");
    expect(source).toContain("key={currentPath}");
    expect(source).not.toContain("const [runtimeReady, setRuntimeReady]");
  });

  it("keeps an error boundary around direct runtime initialization", () => {
    const source = readFileSync(appSourcePath, "utf8");

    expect(source).toContain("<ErrorBoundary>");
    expect(source).toContain("</ErrorBoundary>");
  });
});
