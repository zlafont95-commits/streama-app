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
const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
const viteConfig = readFileSync(resolve(root, "vite.config.ts"), "utf8");

describe("production dependency hygiene", () => {
  it("keeps patched direct production dependencies and aligned tRPC packages", () => {
    expect(packageJson.dependencies["@aws-sdk/client-s3"]).toContain("3.1111.0");
    expect(packageJson.dependencies["@aws-sdk/s3-request-presigner"]).toContain("3.1111.0");
    expect(packageJson.dependencies.express).toContain("4.22.2");
    expect(packageJson.dependencies["drizzle-orm"]).toContain("0.45.2");
    ["@trpc/client", "@trpc/react-query", "@trpc/server"].forEach(dependency => expect(packageJson.dependencies[dependency]).toContain("11.18.0"));
  });

  it("does not retain the Vite-incompatible development-only JSX location plugin", () => {
    expect(packageJson.devDependencies["@builder.io/vite-plugin-jsx-loc"]).toBeUndefined();
    expect(viteConfig).not.toContain("vite-plugin-jsx-loc");
    expect(viteConfig).not.toContain("jsxLocPlugin");
  });
});
