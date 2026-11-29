/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Home.tsx"), "utf8");

describe("Home realtime refresh boundary", () => {
  it("refreshes persisted home content and account activity from mutation-only shared updates without polling", () => {
    expect(source).toContain('useMultipleContentUpdates(["track", "video", "playlist", "activity"], refreshHome)');
    expect(source).toContain("utils.realtimeContent.getTracks.invalidate()");
    expect(source).toContain("utils.realtimeContent.getActivity.invalidate()");
    expect(source).not.toContain("refetchInterval");
  });
});
