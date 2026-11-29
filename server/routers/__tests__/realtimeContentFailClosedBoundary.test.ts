/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const queries = read("server/db/contentQueries.ts");
const service = read("server/services/realtimeDataService.ts");
const router = read("server/routers/realtimeContent.ts");
const home = read("client/src/pages/Home.tsx");

describe("realtime content fail-closed boundary", () => {
  it("throws when the active Home readers lack a database instead of returning successful empty data", () => {
    for (const name of ["getTracksFromDb", "getVideosFromDb", "getPodcastsFromDb", "getPlaylistsFromDb", "getUserActivityFromDb"]) {
      const start = queries.indexOf(`export async function ${name}`);
      const next = queries.indexOf("export async function", start + 1);
      const implementation = queries.slice(start, next === -1 ? undefined : next);
      expect(implementation).toContain('if (!db) throw new Error("Database unavailable');
      expect(implementation).not.toContain("return [];");
    }
  });

  it("does not catch failed active reader calls and convert them into empty success arrays", () => {
    expect(service).toContain("generateLiveTrackData = async () => await getTracksFromDb(20)");
    expect(service).toContain("generateLiveVideoData = async () => await getVideosFromDb(20)");
    expect(service).toContain("generateLivePodcastData = async () => await getPodcastsFromDb(20)");
    expect(service).toContain("generateLivePlaylistData = async () => await getPlaylistsFromDb(20)");
    expect(service).toContain("generateLiveActivityData = async (userId: number) => await getUserActivityFromDb(userId, 30)");
  });

  it("does not register unused fallback helpers as active realtime content router procedures", () => {
    for (const helper of ["generateLiveTrendingData", "generateLiveUserLikedSongs", "generateLiveUserPlaylists", "generateLiveListeningHistory", "generateLiveLeaderboardData", "generateLiveSearchData"]) {
      expect(router).not.toContain(helper);
    }
  });

  it("keeps Home query failures visibly distinct from genuinely empty persisted collections", () => {
    expect(home).toContain("tracks.isError ? <ErrorSection>");
    expect(home).toContain("playlists.isError ? <ErrorSection>");
    expect(home).toContain("videos.isError ? <ErrorSection>");
    expect(home).toContain("activity.isError ? <ErrorSection>");
  });
});
