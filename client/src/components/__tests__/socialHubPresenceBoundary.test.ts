/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const socialHub = readFileSync(resolve(process.cwd(), "client/src/pages/SocialHub.tsx"), "utf8");
const activeUsers = readFileSync(resolve(process.cwd(), "client/src/pages/ActiveUsers.tsx"), "utf8");

describe("social hub presence boundary", () => {
  it("does not imply that member presence is currently shared", () => {
    expect(socialHub).toContain("Presence privacy");
    expect(socialHub).toContain("consent requirement");
    expect(socialHub).not.toContain("See privacy-safe presence shared by other members");
  });

  it("keeps the destination aligned with the consented friends-only presence page", () => {
    expect(socialHub).toContain('href: "/active-users"');
    expect(activeUsers).toContain("Friends who chose to appear online");
    expect(activeUsers).toContain("Share with accepted friends");
    expect(activeUsers).toContain("generated accounts or inferred activity");
  });
});
