/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import net from "node:net";

function assertValidPort(port: number) {
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(`Invalid TCP port: ${port}`);
  }
}

/**
 * Checks whether the local runtime can bind the requested TCP port without
 * retaining the listener. This keeps deployment startup recovery deterministic
 * when a preferred port is already occupied.
 */
export function isPortAvailable(port: number): Promise<boolean> {
  assertValidPort(port);

  return new Promise(resolve => {
    const probe = net.createServer();
    probe.once("error", () => resolve(false));
    probe.listen(port, () => {
      probe.close(() => resolve(true));
    });
  });
}

/**
 * Finds the first bindable port in a bounded range. A bounded search prevents
 * startup from hanging indefinitely when the environment has no usable ports.
 */
export async function findAvailablePort(startPort: number = 3000, maxAttempts: number = 20): Promise<number> {
  assertValidPort(startPort);
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new Error(`Invalid port search attempt count: ${maxAttempts}`);
  }

  const endPort = Math.min(65_535, startPort + maxAttempts - 1);
  for (let port = startPort; port <= endPort; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }

  throw new Error(`No available port found starting from ${startPort}`);
}
