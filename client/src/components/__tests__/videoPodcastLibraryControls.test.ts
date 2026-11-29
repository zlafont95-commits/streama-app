/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const videos = readFileSync(resolve(import.meta.dirname, "../../pages/Videos.tsx"), "utf8");
const podcasts = readFileSync(resolve(import.meta.dirname, "../../pages/Podcasts.tsx"), "utf8");
const music = readFileSync(resolve(import.meta.dirname, "../../pages/Music.tsx"), "utf8");

describe("video and podcast library controls", () => {
  it("filters and sorts only returned persisted media records", () => {
    for (const page of [videos, podcasts]) {
      expect(page).toContain("const [libraryQuery, setLibraryQuery]");
      expect(page).toContain("const [sortOrder, setSortOrder]");
      expect(page).toContain("gridItems.filter");
      expect(page).toContain("items={visibleGridItems}");
    }
    expect(videos).toContain("No published videos match this filter.");
    expect(podcasts).toContain("No published podcasts match this filter.");
  });

  it("retains server-authorized playback and avoids mock catalogs", () => {
    for (const page of [videos, podcasts]) {
      expect(page).toContain("utils.creatorCatalog.getPlaybackUrl.fetch");
      expect(page).not.toContain("mockVideos");
      expect(page).not.toContain("mockPodcasts");
    }
  });

  it("uses a short query cache while preserving realtime invalidation for authoritative media changes", () => {
    for (const page of [music, videos, podcasts]) {
      expect(page).toContain("{ staleTime: 30_000 }");
      expect(page).toContain("utils.playlist.getAll.invalidate");
      expect(page).toContain("useContentUpdates");
    }
    expect(music).toContain("utils.realtimeContent.getTracks.invalidate");
    expect(videos).toContain("utils.realtimeContent.getVideos.invalidate");
    expect(podcasts).toContain("utils.realtimeContent.getPodcasts.invalidate");
  });

  it("uses a layout-only Music grid skeleton while published track records load", () => {
    expect(music).toContain("import LoadingSkeleton from '@/components/LoadingSkeleton'");
    expect(music).toContain('<LoadingSkeleton count={10} type="grid" height="220px" />');
    expect(music).not.toContain("mockTracks");
  });
});
