/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("media context production boundary", () => {
  it("keeps direct media playback while excluding unfinished browser-only queue controls", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/contexts/MediaContext.tsx"), "utf8");
    ["skipNext", "skipPrevious", "TODO: Implement playlist functionality", "console.log(\"Skip"].forEach(marker => {
      expect(source).not.toContain(marker);
    });
    expect(source).toContain("playMedia: (media: MediaItem) => void;");
  });
});
