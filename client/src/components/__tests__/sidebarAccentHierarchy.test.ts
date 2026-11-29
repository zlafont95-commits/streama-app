/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/components/YouTubeLayout.tsx"), "utf8");

describe("sidebar accent hierarchy", () => {
  it("maps social, music, engagement, achievement, and trending navigation to distinct Onyx accents", () => {
    [
      "SIDEBAR_ACCENTS.purple",
      "SIDEBAR_ACCENTS.cyan",
      "SIDEBAR_ACCENTS.pink",
      "SIDEBAR_ACCENTS.green",
      "SIDEBAR_ACCENTS.orange",
      "const accent = getSidebarItemAccent(item.id)",
    ].forEach(marker => expect(source).toContain(marker));
  });
});
