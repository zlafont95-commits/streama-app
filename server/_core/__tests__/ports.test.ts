/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import net, { type AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { findAvailablePort, isPortAvailable } from "../ports";

const openServers: net.Server[] = [];

async function occupyEphemeralPort(): Promise<number> {
  const server = net.createServer();
  openServers.push(server);

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen({ host: "127.0.0.1", port: 0 }, resolve);
  });

  return (server.address() as AddressInfo).port;
}

async function closeServer(server: net.Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()));
  });
}

afterEach(async () => {
  await Promise.all(openServers.splice(0).map(closeServer));
});

describe("server port selection recovery", () => {
  it("detects a port actively held by another local listener", async () => {
    const occupiedPort = await occupyEphemeralPort();

    await expect(isPortAvailable(occupiedPort)).resolves.toBe(false);
  });

  it("falls back to a usable port when the preferred port is busy", async () => {
    const occupiedPort = await occupyEphemeralPort();

    const recoveredPort = await findAvailablePort(occupiedPort, 20);

    expect(recoveredPort).not.toBe(occupiedPort);
    await expect(isPortAvailable(recoveredPort)).resolves.toBe(true);
  });

  it("fails deterministically when its bounded candidate range is exhausted", async () => {
    const occupiedPort = await occupyEphemeralPort();

    await expect(findAvailablePort(occupiedPort, 1)).rejects.toThrow(
      `No available port found starting from ${occupiedPort}`
    );
  });

  it("rejects invalid deployment port values before probing the operating system", async () => {
    await expect(findAvailablePort(0)).rejects.toThrow("Invalid TCP port: 0");
    await expect(findAvailablePort(3000, 0)).rejects.toThrow("Invalid port search attempt count: 0");
  });
});
