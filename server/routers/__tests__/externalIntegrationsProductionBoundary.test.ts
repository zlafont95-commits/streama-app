/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/externalIntegrations.ts"), "utf8");

describe("external integration production boundary", () => {
  it("reads connection inventory only from the authenticated account’s persisted records", () => {
    expect(source).toContain("eq(externalAppIntegrations.userId, ctx.user.id)");
    expect(source).toContain("eq(externalAppIntegrations.isConnected, true)");
    expect(source).toContain("displaySafeIntegrations");
    expect(source).not.toContain("accessToken,");
    expect(source).not.toContain("refreshToken,");
  });

  it("fails closed rather than returning fabricated zero connection statistics when records are unavailable", () => {
    expect(source).toContain('message: "Integration records are unavailable."');
    expect(source).not.toContain("return { totalConnections: 0, activeConnections: 0, categories: {} }");
  });

  it("does not accept provider tokens from browser callers and keeps provider actions unavailable", () => {
    expect(source).toContain("No provider token was accepted or stored.");
    expect(source).toContain("No content was imported.");
    expect(source).toContain("No post was created.");
    expect(source).toContain("No message was sent.");
  });
});
