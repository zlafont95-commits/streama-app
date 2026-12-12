/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const mainSource = readFileSync(resolve(process.cwd(), "client/src/main.tsx"), "utf8");
const authSource = readFileSync(resolve(process.cwd(), "client/src/_core/hooks/useAuth.ts"), "utf8");
const accountSource = readFileSync(resolve(process.cwd(), "client/src/pages/Account.tsx"), "utf8");

describe("authentication redirect boundary", () => {
  it("does not hard-navigate from background query or mutation failures", () => {
    expect(mainSource).toContain("Authentication required; waiting for explicit login.");
    expect(mainSource).not.toContain("window.location.href = getLoginUrl()");
    expect(mainSource).not.toContain("redirectToLoginIfUnauthorized");
    expect(mainSource).toContain('credentials: "include"');
  });

  it("retains explicit protected-route authentication behavior", () => {
    expect(authSource).toContain("redirectOnUnauthenticated");
    expect(accountSource).toContain("useAuth({ redirectOnUnauthenticated: true })");
  });
});
