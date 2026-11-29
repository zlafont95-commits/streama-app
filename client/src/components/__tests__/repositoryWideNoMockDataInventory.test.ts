/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const activeRoots = ["client/src", "server", "shared", "drizzle"];
const sourceExtensions = new Set([".ts", ".tsx", ".js", ".mjs"]);
const forbiddenActiveMarkers = [
  "via.placeholder.com",
  "mockdata",
  "mock_data",
  "mocktracks",
  "demodata",
  "sampledata",
  "fakedata",
  "faker.",
  "lorem ipsum",
  "placeholderavatar",
] as const;

function activeSourceFiles(relativePath: string): string[] {
  const absolutePath = resolve(root, relativePath);
  if (!existsSync(absolutePath)) return [];
  return readdirSync(absolutePath, { withFileTypes: true }).flatMap(entry => {
    const childRelativePath = join(relativePath, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : activeSourceFiles(childRelativePath);
    const extension = entry.name.slice(entry.name.lastIndexOf("."));
    return sourceExtensions.has(extension) && !entry.name.includes(".test.") && !entry.name.includes(".spec.") ? [childRelativePath] : [];
  });
}

describe("repository-wide no-mock-data inventory", () => {
  it("keeps active client and server source free of known fabricated-data and placeholder asset markers", () => {
    const activeFiles = activeRoots.flatMap(activeSourceFiles);
    expect(activeFiles.length).toBeGreaterThan(0);
    activeFiles.forEach(path => {
      const source = readFileSync(resolve(root, path), "utf8").toLowerCase();
      forbiddenActiveMarkers.forEach(marker => expect(source, `${path} retains ${marker}`).not.toContain(marker));
    });
  });

  it("does not retain retired source-rewrite tooling that can inject placeholder or mock content", () => {
    [
      "scripts/use-mock-data.mjs",
      "scripts/connect-backend-apis.mjs",
      "scripts/convert-all-pages-to-grid.mjs",
      "scripts/fix-typescript-errors.mjs",
      "scripts/connect-all-apis.mjs",
      "scripts/seed-plans.ts",
      "server/db/connectivityDb.ts",
      "client/src/services/streakReminderService.ts",
    ].forEach(path => expect(existsSync(resolve(root, path)), `${path} must remain retired`).toBe(false));
  });

  it("keeps runtime build configuration free of placeholder asset and fabricated-data markers", () => {
    const runtimeConfig = readFileSync(resolve(root, "vite.config.ts"), "utf8").toLowerCase();
    forbiddenActiveMarkers.forEach(marker => expect(runtimeConfig, `vite.config.ts retains ${marker}`).not.toContain(marker));
  });
});
