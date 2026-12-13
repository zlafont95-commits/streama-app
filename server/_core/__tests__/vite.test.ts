/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import express from "express";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { resolveDevViteConfig, serveStatic } from "../vite";

let distPath = "";
let server: Server | undefined;
let baseUrl = "";

async function startStaticServer() {
  const app = express();
  serveStatic(app, distPath);
  server = createServer(app);

  await new Promise<void>((resolve, reject) => {
    server?.once("error", reject);
    server?.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
}

beforeEach(async () => {
  distPath = await mkdtemp(path.join(tmpdir(), "streama-static-"));
  await mkdir(path.join(distPath, "assets"));
  await writeFile(path.join(distPath, "assets", "app-a1b2c3.js"), "hashed asset");
  await writeFile(path.join(distPath, "manifest.webmanifest"), "manifest");
  await writeFile(path.join(distPath, "index.html"), "<html><body>application shell</body></html>");
  await startStaticServer();
});

afterEach(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server?.close(error => (error ? reject(error) : resolve()));
    });
    server = undefined;
  }
  await rm(distPath, { force: true, recursive: true });
});

describe("production static-serving cache policy", () => {
  it("serves hashed build assets with an immutable cache contract", async () => {
    const response = await fetch(`${baseUrl}/assets/app-a1b2c3.js`);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    await expect(response.text()).resolves.toBe("hashed asset");
  });

  it("keeps non-hashed public files fresh", async () => {
    const response = await fetch(`${baseUrl}/manifest.webmanifest`);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-cache");
    await expect(response.text()).resolves.toBe("manifest");
  });

  it("returns the fresh application shell for unknown client routes", async () => {
    const response = await fetch(`${baseUrl}/music/discover`);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-cache");
    await expect(response.text()).resolves.toContain("application shell");
  });
});

describe("development Vite configuration", () => {
  it("evaluates the project config before creating middleware so source modules use the client root", async () => {
    const config = await resolveDevViteConfig("development");

    expect(config.root).toBe(path.resolve(process.cwd(), "client"));
    expect(config.publicDir).toBe(path.resolve(process.cwd(), "client", "public"));
    expect(config.resolve?.alias).toMatchObject({
      "@": path.resolve(process.cwd(), "client", "src"),
    });
  });
});
