/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/_core/index.ts"), "utf8");

describe("production HTTP security headers", () => {
  it("trusts the managed TLS proxy and suppresses Express fingerprinting", () => {
    expect(source).toContain('app.set("trust proxy", 1)');
    expect(source).toContain('app.disable("x-powered-by")');
  });

  it("sets baseline response headers without imposing a brittle application CSP", () => {
    expect(source).toContain('"X-Content-Type-Options", "nosniff"');
    expect(source).toContain('"X-Frame-Options", "SAMEORIGIN"');
    expect(source).toContain('"Referrer-Policy", "strict-origin-when-cross-origin"');
    expect(source).toContain('"Permissions-Policy", "camera=(self), microphone=(self), geolocation=()"');
    expect(source).toContain('"Strict-Transport-Security", "max-age=31536000; includeSubDomains"');
  });
});
