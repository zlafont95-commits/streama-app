/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "client/src/pages/Playlists.tsx"), "utf8");

describe("playlists production boundary", () => {
  it("uses typed account-owned playlists and the verified creation mutation", () => {
    expect(source).toContain("type PlaylistRecord");
    expect(source).toContain("trpc.playlist.getAll.useQuery()");
    expect(source).toContain("trpc.playlist.create.useMutation");
    expect(source).not.toContain("@ts-nocheck");
  });

  it("does not retain simulated card play, like, or contextual action handlers", () => {
    ["handlePlayPlaylist", "handleLikePlaylist", "handleMoreOptions", "console.log", "toast.success", "ContentGrid", "via.placeholder"].forEach(marker => expect(source).not.toContain(marker));
    expect(source).toContain("account-owned playlists");
  });
});
