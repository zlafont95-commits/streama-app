/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import express from "express";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

const mocks = vi.hoisted(() => ({
  createSessionToken: vi.fn(),
  exchangeCodeForToken: vi.fn(),
  getUserInfo: vi.fn(),
  upsertUser: vi.fn(),
}));

vi.mock("../../db", () => ({
  upsertUser: mocks.upsertUser,
}));

vi.mock("../sdk", () => ({
  sdk: {
    createSessionToken: mocks.createSessionToken,
    exchangeCodeForToken: mocks.exchangeCodeForToken,
    getUserInfo: mocks.getUserInfo,
  },
}));

import { registerOAuthRoutes } from "../oauth";

let server: Server | undefined;
let baseUrl = "";

async function startCallbackServer() {
  const app = express();
  registerOAuthRoutes(app);
  server = createServer(app);

  await new Promise<void>((resolve, reject) => {
    server?.once("error", reject);
    server?.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
}

afterEach(async () => {
  if (!server) return;
  await new Promise<void>((resolve, reject) => {
    server?.close(error => (error ? reject(error) : resolve()));
  });
  server = undefined;
});

beforeEach(async () => {
  vi.clearAllMocks();
  await startCallbackServer();
});

describe("OAuth callback", () => {
  it("rejects incomplete callbacks before contacting the provider", async () => {
    const response = await fetch(`${baseUrl}/api/oauth/callback?code=only-code`, { redirect: "manual" });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "code and state are required" });
    expect(mocks.exchangeCodeForToken).not.toHaveBeenCalled();
    expect(mocks.upsertUser).not.toHaveBeenCalled();
  });

  it("persists verified identity, issues an http-only session, and redirects home", async () => {
    mocks.exchangeCodeForToken.mockResolvedValue({ accessToken: "provider-access-token" });
    mocks.getUserInfo.mockResolvedValue({
      email: "account@example.test",
      loginMethod: "manus",
      name: "Account Holder",
      openId: "oauth-account-123",
    });
    mocks.createSessionToken.mockResolvedValue("server-issued-session-token");

    const response = await fetch(`${baseUrl}/api/oauth/callback?code=valid-code&state=valid-state`, {
      redirect: "manual",
    });

    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/");
    expect(response.headers.get("set-cookie")).toContain(`${COOKIE_NAME}=server-issued-session-token`);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(mocks.exchangeCodeForToken).toHaveBeenCalledWith("valid-code", "valid-state");
    expect(mocks.getUserInfo).toHaveBeenCalledWith("provider-access-token");
    expect(mocks.upsertUser).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "account@example.test",
        lastSignedIn: expect.any(Date),
        loginMethod: "manus",
        name: "Account Holder",
        openId: "oauth-account-123",
      })
    );
    expect(mocks.createSessionToken).toHaveBeenCalledWith("oauth-account-123", {
      expiresInMs: ONE_YEAR_MS,
      name: "Account Holder",
    });
  });

  it("fails closed when the provider response has no durable identity", async () => {
    mocks.exchangeCodeForToken.mockResolvedValue({ accessToken: "provider-access-token" });
    mocks.getUserInfo.mockResolvedValue({ name: "Unidentified Account" });

    const response = await fetch(`${baseUrl}/api/oauth/callback?code=valid-code&state=valid-state`, {
      redirect: "manual",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "openId missing from user info" });
    expect(mocks.upsertUser).not.toHaveBeenCalled();
    expect(mocks.createSessionToken).not.toHaveBeenCalled();
  });

  it("returns a generic server error without issuing a session when the provider exchange fails", async () => {
    mocks.exchangeCodeForToken.mockRejectedValue(new Error("provider unavailable"));

    const response = await fetch(`${baseUrl}/api/oauth/callback?code=valid-code&state=valid-state`, {
      redirect: "manual",
    });

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: "OAuth callback failed" });
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(mocks.upsertUser).not.toHaveBeenCalled();
    expect(mocks.createSessionToken).not.toHaveBeenCalled();
  });
});
