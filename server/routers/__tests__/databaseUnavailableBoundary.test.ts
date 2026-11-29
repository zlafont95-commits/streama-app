/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

function routerSources(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return entry === "__tests__" ? [] : routerSources(path);
    return path.endsWith(".ts") ? [path] : [];
  });
}

describe("database unavailable production boundary", () => {
  it("does not render unavailable connectivity, music, library, podcast-rating, or social records as zero-valued data", () => {
    const connectivity = read("server/routers/connectivityFeatures.ts");
    const music = read("server/routers/music.ts");
    const library = read("server/routers/playlistLibrary.ts");
    const podcast = read("server/routers/podcast.ts");
    const social = read("server/routers/social.ts");
    const video = read("server/routers/video.ts");

    expect(connectivity).not.toContain("return { platforms: [], total: 0 }");
    expect(music).not.toContain("if (!db) return []");
    expect(music).not.toContain("if (!db) return false");
    expect(music).not.toContain("return { totalPlays: 0, uniqueSongs: 0, totalMinutes: 0 }");
    expect(library).not.toContain("return { playlists: [], total: 0 }");
    expect(library).not.toContain("return { items: [], total: 0 }");
    expect(library).not.toContain("return { totalItems: 0, likedTracks: 0, playlists: 0, listeningEvents: 0 }");
    expect(podcast).not.toContain("if (!db) return []");
    expect(podcast).not.toContain("if (!db) return null");
    expect(podcast).not.toContain("return { ratings: [], averageRating: 0, totalRatings: 0 }");
    expect(social).not.toContain("if (!db) return { activities: [], total: 0 }");
    expect(video).not.toContain("if (!db) return []");
  });

  it("keeps direct database failure states explicit", () => {
    expect(read("server/routers/connectivityFeatures.ts")).toContain("Connection storage is unavailable.");
    expect(read("server/routers/music.ts")).toContain("Database unavailable");
    expect(read("server/routers/playlistLibrary.ts")).toContain("Database unavailable");
    expect(read("server/routers/podcast.ts")).toContain("Podcast ratings are unavailable.");
    expect(read("server/routers/social.ts")).toContain("Database unavailable");
    expect(read("server/routers/video.ts")).toContain("Database unavailable");
  });

  it("does not allow any active router to represent unavailable database data as empty, null, or zero-shaped output", () => {
    const fallbackPattern = /if\s*\(!db\)\s*return\s*(?:\[\]|null|\{)/;
    routerSources(resolve(process.cwd(), "server/routers")).forEach(path => {
      const source = readFileSync(path, "utf8");
      expect(source, `${path} has a database-unavailable fallback response`).not.toMatch(fallbackPattern);
    });
  });
});
