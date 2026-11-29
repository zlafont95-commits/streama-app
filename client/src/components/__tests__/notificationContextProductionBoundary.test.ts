/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("notification context production boundary", () => {
  it("keeps client-side notices ephemeral and uses opaque identifiers", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/contexts/NotificationContext.tsx"), "utf8");
    expect(source).toContain("crypto.randomUUID()");
    expect(source).not.toContain("musicstream_notifications");
    expect(source).not.toContain("localStorage.setItem");
    expect(source).not.toContain("localStorage.getItem");
    expect(source).not.toContain("Math.random");
  });
});
