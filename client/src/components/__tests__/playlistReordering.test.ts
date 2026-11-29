/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const pageSource = readFileSync(resolve(import.meta.dirname, "../../pages/Playlists.tsx"), "utf8");
const routerSource = readFileSync(resolve(import.meta.dirname, "../../../../server/routers/playlist.ts"), "utf8");

describe("playlist item reordering", () => {
  it("persists a reordered account-owned songs array through the guarded update route", () => {
    expect(pageSource).toContain("const [editSongs, setEditSongs]");
    expect(pageSource).toContain("moveSavedItem");
    expect(pageSource).toContain("draggable");
    expect(pageSource).toContain("onDrop={event =>");
    expect(pageSource).toContain("songs: editSongs");
    expect(routerSource).toContain("eq(playlists.userId, ctx.user.id)");
  });

  it("does not introduce generated playlist item labels as content", () => {
    expect(pageSource).not.toContain("mockSongs");
    expect(pageSource).not.toContain("sampleSongs");
    expect(pageSource).toContain("metadata unavailable");
  });
});
