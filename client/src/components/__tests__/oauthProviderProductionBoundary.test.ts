/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  getConnectedAccounts,
  getValidAccessToken,
  isConnected,
  isProviderConfigured,
  initiateOAuth,
} from "@/services/oauthService";

describe("OAuth provider production boundary", () => {
  it("does not claim configured browser-side provider connections", async () => {
    expect(isProviderConfigured("spotify")).toBe(false);
    expect(isConnected("spotify")).toBe(false);
    expect(getConnectedAccounts()).toEqual([]);
    await expect(getValidAccessToken("spotify")).resolves.toBeNull();
    await expect(initiateOAuth("spotify")).rejects.toThrow("server-side OAuth");
  });

  it("does not retain mock tokens, profiles, or browser credential storage", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/services/oauthService.ts"), "utf8");
    const connector = readFileSync(resolve(process.cwd(), "client/src/components/OAuthConnectButton.tsx"), "utf8");
    expect(source).not.toContain("mock_access_token");
    expect(source).not.toContain("mock_refresh_token");
    expect(source).not.toContain("dicebear");
    expect(source).not.toContain("localStorage");
    expect(source).toContain("encrypted credential storage");
    expect(connector).toContain("Server-side OAuth unavailable");
    expect(connector).not.toContain("add your Client ID in environment variables");
  });
});
