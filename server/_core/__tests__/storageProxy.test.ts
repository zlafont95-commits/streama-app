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

const requestPreview = globalThis.fetch;
const mocks = vi.hoisted(() => ({
  env: {
    cookieSecret: "test-cookie-secret-that-is-long-enough-32-bytes",
    forgeApiKey: "server-only-forge-secret",
    forgeApiUrl: "https://forge.example/api/",
  },
  fetch: vi.fn(),
  authenticateRequest: vi.fn(),
}));

vi.mock("../env", () => ({ ENV: mocks.env }));
vi.mock("../sdk", () => ({ sdk: { authenticateRequest: mocks.authenticateRequest } }));

import { createSidecarVideoProxyUrl } from "../storageProxyCapability";
import { registerStorageProxy } from "../storageProxy";

const VIDEO_KEY = "sidecar/42/video/11111111-1111-4111-8111-111111111111.mp4";
let server: Server | undefined;
let baseUrl = "";
let consoleError: ReturnType<typeof vi.spyOn> | undefined;

async function startProxyServer() {
  const app = express();
  registerStorageProxy(app);
  server = createServer(app);
  await new Promise<void>((resolve, reject) => {
    server?.once("error", reject);
    server?.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
}

function signedVideoUrl(nowMs = Date.now()) {
  return createSidecarVideoProxyUrl(VIDEO_KEY, 42, 900, nowMs);
}

function configureVideoOwner(userId = 42) {
  mocks.authenticateRequest.mockResolvedValue({ id: userId });
}

function configureStorageResponses() {
  mocks.fetch
    .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://storage.example/signed-object?token=temporary" }), {
      headers: { "content-type": "application/json" },
      status: 200,
    }))
    .mockResolvedValueOnce(new Response("private-video-bytes", {
      headers: { "content-type": "video/mp4" },
      status: 200,
    }));
}

afterEach(async () => {
  vi.unstubAllGlobals();
  consoleError?.mockRestore();
  if (!server) return;
  await new Promise<void>((resolve, reject) => {
    server?.close(error => (error ? reject(error) : resolve()));
  });
  server = undefined;
});

beforeEach(async () => {
  vi.clearAllMocks();
  mocks.env.cookieSecret = "test-cookie-secret-that-is-long-enough-32-bytes";
  mocks.env.forgeApiKey = "server-only-forge-secret";
  mocks.env.forgeApiUrl = "https://forge.example/api/";
  mocks.authenticateRequest.mockReset().mockRejectedValue(new Error("not signed in"));
  mocks.fetch.mockReset();
  vi.stubGlobal("fetch", mocks.fetch);
  consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  await startProxyServer();
});

describe("storage proxy security boundary", () => {
  it("rejects an empty storage key before contacting the storage provider", async () => {
    const response = await requestPreview(`${baseUrl}/manus-storage/`);
    expect(response.status).toBe(400);
    await expect(response.text()).resolves.toBe("Missing storage key");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("fails closed when server-side storage credentials are unavailable", async () => {
    mocks.env.forgeApiKey = "";
    const response = await requestPreview(`${baseUrl}/manus-storage/icon-96_77042788.png`);
    expect(response.status).toBe(500);
    await expect(response.text()).resolves.toBe("Storage proxy not configured");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("does not let an unauthenticated caller re-sign a private video by supplying its full object key", async () => {
    const response = await requestPreview(`${baseUrl}/manus-storage/${encodeURIComponent(VIDEO_KEY)}`);
    expect(response.status).toBe(403);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.authenticateRequest).not.toHaveBeenCalled();
  });

  it("does not re-sign arbitrary private object keys, even when they are syntactically valid paths", async () => {
    const response = await requestPreview(`${baseUrl}/manus-storage/${encodeURIComponent("users/42/private/asset.mp4")}`);
    expect(response.status).toBe(404);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.authenticateRequest).not.toHaveBeenCalled();
  });

  it("requires the authenticated owner for a valid signed video URL", async () => {
    configureVideoOwner(43);
    const response = await requestPreview(`${baseUrl}${signedVideoUrl()}`);
    expect(response.status).toBe(403);
    await expect(response.text()).resolves.toBe("Private storage access denied");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("rejects an otherwise valid owner capability after its expiry boundary", async () => {
    configureVideoOwner();
    const issuedAt = Date.now() - 901_000;
    const response = await requestPreview(`${baseUrl}${signedVideoUrl(issuedAt)}`);
    expect(response.status).toBe(410);
    await expect(response.text()).resolves.toBe("Private storage access denied");
    expect(mocks.authenticateRequest).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("requires a valid signature bound to the exact video key", async () => {
    configureVideoOwner();
    const url = new URL(signedVideoUrl(), baseUrl);
    url.pathname = `/manus-storage/${encodeURIComponent("sidecar/42/video/22222222-2222-4222-8222-222222222222.mp4")}`;
    const response = await requestPreview(url);
    expect(response.status).toBe(403);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("serves a signed private video only to its owner and never caches the response", async () => {
    configureVideoOwner();
    configureStorageResponses();
    const response = await requestPreview(`${baseUrl}${signedVideoUrl()}`);
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).toBe("video/mp4");
    await expect(response.text()).resolves.toBe("private-video-bytes");
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
    const [providerUrl, providerOptions] = mocks.fetch.mock.calls[0];
    expect(providerUrl).toBeInstanceOf(URL);
    expect(providerUrl.toString()).toBe(`https://forge.example/api/v1/storage/presign/get?path=${encodeURIComponent(VIDEO_KEY)}`);
    expect(providerOptions).toEqual({ headers: { Authorization: "Bearer server-only-forge-secret" } });
  });

  it("serves only an explicit public asset without requiring authentication", async () => {
    mocks.fetch
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://storage.example/public-icon" }), { status: 200 }))
      .mockResolvedValueOnce(new Response("public-icon-bytes", { status: 200, headers: { "content-type": "image/png" } }));

    const publicKey = "public/literature-storyteller-hero_deb94ddc.mp4";
    const response = await requestPreview(`${baseUrl}/manus-storage/${encodeURIComponent(publicKey)}`);
    expect(response.status).toBe(200);
    await expect(response.text()).resolves.toBe("public-icon-bytes");
    expect(mocks.authenticateRequest).not.toHaveBeenCalled();
    expect(mocks.fetch).toHaveBeenCalledTimes(2);
    expect(String(mocks.fetch.mock.calls[0][0])).toContain(`path=${encodeURIComponent(publicKey)}`);
  });

  it("contains upstream error detail and provider credentials behind a generic gateway error", async () => {
    configureVideoOwner();
    mocks.fetch.mockResolvedValue(new Response("provider-detail: server-only-forge-secret", { status: 403 }));
    const response = await requestPreview(`${baseUrl}${signedVideoUrl()}`);
    const body = await response.text();
    expect(response.status).toBe(502);
    expect(body).toBe("Storage backend error");
    expect(body).not.toContain("provider-detail");
    expect(body).not.toContain("server-only-forge-secret");
    expect(mocks.fetch).toHaveBeenCalledOnce();
  });

  it("fails closed when the storage provider does not return a signed URL", async () => {
    mocks.fetch.mockResolvedValueOnce(new Response(JSON.stringify({}), { status: 200 }));
    const response = await requestPreview(`${baseUrl}/manus-storage/icon-96_77042788.png`);
    expect(response.status).toBe(502);
    await expect(response.text()).resolves.toBe("Empty signed URL from storage backend");
  });

  it("turns provider network failures into a generic gateway error without exposing credentials", async () => {
    configureVideoOwner();
    mocks.fetch.mockRejectedValue(new Error("network failure: server-only-forge-secret"));
    const response = await requestPreview(`${baseUrl}${signedVideoUrl()}`);
    const body = await response.text();
    expect(response.status).toBe(502);
    expect(body).toBe("Storage proxy error");
    expect(body).not.toContain("server-only-forge-secret");
  });
});
