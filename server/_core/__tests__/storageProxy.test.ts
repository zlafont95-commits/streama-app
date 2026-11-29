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
    forgeApiKey: "server-only-forge-secret",
    forgeApiUrl: "https://forge.example/api/",
  },
  fetch: vi.fn(),
}));

vi.mock("../env", () => ({ ENV: mocks.env }));

import { registerStorageProxy } from "../storageProxy";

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
  mocks.env.forgeApiKey = "server-only-forge-secret";
  mocks.env.forgeApiUrl = "https://forge.example/api/";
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

    const response = await requestPreview(`${baseUrl}/manus-storage/private%2Fasset.mp3`);

    expect(response.status).toBe(500);
    await expect(response.text()).resolves.toBe("Storage proxy not configured");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("contains upstream error detail and provider credentials behind a generic gateway error", async () => {
    mocks.fetch.mockResolvedValue(new Response("provider-detail: server-only-forge-secret", { status: 403 }));

    const response = await requestPreview(`${baseUrl}/manus-storage/private%2Fasset.mp3`);
    const body = await response.text();

    expect(response.status).toBe(502);
    expect(body).toBe("Storage backend error");
    expect(body).not.toContain("provider-detail");
    expect(body).not.toContain("server-only-forge-secret");
    expect(mocks.fetch).toHaveBeenCalledOnce();
    const [providerUrl, providerOptions] = mocks.fetch.mock.calls[0];
    expect(providerUrl).toBeInstanceOf(URL);
    expect(providerUrl.toString()).toBe("https://forge.example/api/v1/storage/presign/get?path=private%2Fasset.mp3");
    expect(providerOptions).toEqual({ headers: { Authorization: "Bearer server-only-forge-secret" } });
  });

  it("fails closed when the provider does not return a signed URL", async () => {
    mocks.fetch.mockResolvedValue(
      new Response(JSON.stringify({}), {
        headers: { "content-type": "application/json" },
        status: 200,
      })
    );

    const response = await requestPreview(`${baseUrl}/manus-storage/private%2Fasset.mp3`);

    expect(response.status).toBe(502);
    await expect(response.text()).resolves.toBe("Empty signed URL from storage backend");
  });

  it("turns provider network failures into a generic gateway error without exposing credentials", async () => {
    mocks.fetch.mockRejectedValue(new Error("network failure: server-only-forge-secret"));

    const response = await requestPreview(`${baseUrl}/manus-storage/private%2Fasset.mp3`);
    const body = await response.text();

    expect(response.status).toBe(502);
    expect(body).toBe("Storage proxy error");
    expect(body).not.toContain("server-only-forge-secret");
  });

  it("uses a no-store temporary redirect only after obtaining a server-side signed URL", async () => {
    mocks.fetch.mockResolvedValue(
      new Response(JSON.stringify({ url: "https://storage.example/signed-object?token=temporary" }), {
        headers: { "content-type": "application/json" },
        status: 200,
      })
    );

    const response = await requestPreview(`${baseUrl}/manus-storage/private%2Fasset.mp3`, { redirect: "manual" });

    expect(response.status).toBe(307);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("location")).toBe("https://storage.example/signed-object?token=temporary");
    expect(response.headers.get("set-cookie")).toBeNull();
  });
});
