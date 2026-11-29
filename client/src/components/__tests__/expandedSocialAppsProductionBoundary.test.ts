/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/ExpandedSocialApps.tsx"), "utf8");

describe("social apps production boundary", () => {
  it("does not retain placeholder data, browser-only interactions, or suppressed TypeScript checks", () => {
    ["@ts-nocheck", "via.placeholder", "toast.success", "console.log", "ContentGrid", "TODO: Connect to backend router"].forEach(marker => expect(source).not.toContain(marker));
  });

  it("states the provider authorization and durable synchronization prerequisites", () => {
    expect(source).toContain("Social app integrations are unavailable");
    expect(source).toContain("approved provider integration");
    expect(source).toContain("durable server-side synchronization");
    expect(source).toContain("Third-party tokens are never displayed");
  });
});
