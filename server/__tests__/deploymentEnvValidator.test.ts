/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - This regression suite may be used only with an authorized Streama build.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - Licensing inquiries: zlafont95@gmail.com
 */

import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const cli = `${root}/scripts/validate-deployment-env.mjs`;

function runNode(...args: string[]) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: "utf8",
  });
}

describe("deployment environment validator", () => {
  it("accepts the leading Node/pnpm separator and a valid port", () => {
    const result = runNode("--", "PORT=3000");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Validated 1 deployment variable assignment(s)");
    expect(result.stdout).toContain("values were not displayed");
  });

  it("accepts ordinary explicit assignments without reading or writing env files", () => {
    const result = runNode("PORT=3000", "VITE_APP_TITLE=Streama");
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("Validated 2 deployment variable assignment(s)");
  });

  it.each([["PORT"], ["=3000"], ["INVALID-KEY=value"], ["PORT=3000", "--"]])(
    "rejects malformed assignment arguments: %s",
    (...args: string[]) => {
      const result = runNode(...args);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("KEY=value assignment");
    },
  );

  it("rejects an invalid port without displaying its value", () => {
    const result = runNode("PORT=70000");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("PORT must be an integer");
    expect(result.stderr).not.toContain("70000");
  });

  it("rejects an empty frontend Forge key and never discloses a secret value", () => {
    const empty = runNode("VITE_FRONTEND_FORGE_API_KEY=");
    expect(empty.status).not.toBe(0);
    expect(empty.stderr).toContain("VITE_FRONTEND_FORGE_API_KEY must be omitted or non-empty");

    const secret = "do-not-disclose-this-value";
    const valid = runNode(`VITE_FRONTEND_FORGE_API_KEY=${secret}`);
    expect(valid.status).toBe(0);
    expect(valid.stdout).not.toContain(secret);
    expect(valid.stderr).not.toContain(secret);
  });

  it("rejects an empty invocation instead of reporting a misleading preflight pass", () => {
    for (const args of [[], ["--"]]) {
      const result = runNode(...args);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("at least one KEY=value assignment");
    }
  });

  it("rejects other explicit empty assignments and a whitespace-only Forge key", () => {
    for (const argument of ["OPTIONAL_API_KEY=", "VITE_FRONTEND_FORGE_API_KEY=   "]) {
      const result = runNode(argument);
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain("must be omitted or non-empty");
    }
  });

  it("rejects duplicate keys without disclosing either supplied value", () => {
    const result = runNode("API_KEY=first-private-value", "API_KEY=second-private-value");
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("duplicate assignment for API_KEY");
    expect(result.stderr).not.toMatch(/first-private-value|second-private-value/);
  });

  it("accepts values containing equals signs without printing the value", () => {
    const result = runNode("API_KEY=opaque=private=value");
    expect(result.status).toBe(0);
    expect(result.stdout).not.toContain("opaque=private=value");
  });

  it("is callable through the package script with pnpm's separator", () => {
    const result = execFileSync("pnpm", ["deploy:validate-env", "--", "PORT=3000"], {
      cwd: root,
      encoding: "utf8",
    });
    expect(result).toContain("Validated 1 deployment variable assignment(s)");
  });

  it("supports quiet pnpm invocation without the runner echoing values", () => {
    const result = execFileSync("pnpm", ["--silent", "deploy:validate-env", "--", "API_KEY=not-a-real-secret"], { cwd: root, encoding: "utf8" });
    expect(result).toContain("Validated 1 deployment variable assignment(s)");
    expect(result).not.toContain("not-a-real-secret");
  });
});
