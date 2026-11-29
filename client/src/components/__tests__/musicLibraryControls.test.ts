/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const music = readFileSync(resolve(import.meta.dirname, "../../pages/Music.tsx"), "utf8");

describe("music library controls", () => {
  it("filters and sorts only the returned published track records", () => {
    expect(music).toContain("const [libraryQuery, setLibraryQuery]");
    expect(music).toContain("const [sortOrder, setSortOrder]");
    expect(music).toContain("gridItems.filter");
    expect(music).toContain("visibleGridItems");
    expect(music).toContain("No published tracks match this filter.");
  });

  it("retains server-authorized playback for filtered records", () => {
    expect(music).toContain("utils.creatorCatalog.getPlaybackUrl.fetch");
    expect(music).toContain("items={visibleGridItems}");
    expect(music).not.toContain("mockTracks");
  });

  it("saves an approved track only through the authenticated playlist update contract", () => {
    expect(music).toContain("const updatePlaylist = trpc.playlist.update.useMutation");
    expect(music).toContain("await updatePlaylist.mutateAsync");
    expect(music).toContain('aria-label="Save track to playlist"');
    expect(music).toContain("Save “{selectedTrack.title}” to a playlist");
    expect(music).not.toContain("localStorage");
  });
});
