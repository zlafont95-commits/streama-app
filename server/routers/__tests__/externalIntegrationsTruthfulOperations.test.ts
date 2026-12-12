/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * Copyright (c) 2026 Zachary Lafontaine. All rights reserved.
 * This Streama source code may not be copied, distributed, modified, or used
 * without Zachary Lafontaine's prior written permission and a signed license.
 */

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../externalIntegrations.ts"), "utf8");

describe("external integration operation truthfulness", () => {
  it("does not claim that unavailable provider actions imported, shared, sent, backed up, or restored data", () => {
    expect(source).toContain('code: "PRECONDITION_FAILED"');
    expect(source).toContain("No content was imported.");
    expect(source).toContain("No post was created.");
    expect(source).toContain("No message was sent.");
    expect(source).toContain("No backup was created.");
    expect(source).toContain("No data was restored.");
    expect(source).not.toContain("playlistsImported:");
    expect(source).not.toContain("tracksImported:");
    expect(source).not.toContain("postUrl:");
    expect(source).not.toContain('backupSize: "15.3 MB"');
  });

  it("does not accept browser-provided provider tokens before server-side OAuth configuration exists", () => {
    expect(source).toContain("function providerConfigurationRequired");
    expect(source).toContain("No provider token was accepted or stored.");
    expect(source).not.toContain("accessToken: z.string()");
    expect(source).not.toContain("refreshToken: z.string().optional()");
    expect(source).not.toContain("newAccessToken: z.string()");
    expect(source).toContain(".set({ isConnected: false, accessToken: null, refreshToken: null, expiresAt: null })");
  });
});
