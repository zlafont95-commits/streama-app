/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const projectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Advanced Search public-content boundary", () => {
  const router = projectFile("server/routers/advancedSearch.ts");
  const page = projectFile("client/src/pages/AdvancedSearch.tsx");

  it("uses persisted public playlists, videos, and published podcasts instead of the former demo result", () => {
    const procedure = router.split("advancedSearch: publicProcedure")[1]?.split("getSearchSuggestions")[0] ?? "";
    expect(router).toContain('import { podcasts, playlists, videos } from "../../drizzle/schema"');
    expect(procedure).toContain("eq(playlists.isPublic, true)");
    expect(procedure).toContain("eq(videos.isPublic, true)");
    expect(procedure).toContain("eq(podcasts.isPublished, true)");
    expect(procedure).not.toContain('id: "track-1",\n          type: "music" as const,\n          title: "Summer Vibes"');
  });

  it("keeps the client on the registered advanced-search router with a query-driven loading, empty, and error experience", () => {
    expect(page).toContain("trpc.advancedSearch.advancedSearch.useQuery");
    expect(page).toContain("Searching public Streama content…");
    expect(page).toContain("No public results found.");
    expect(page).toContain("Search is temporarily unavailable.");
  });

  it("documents and preserves the private-library exclusion boundary", () => {
    expect(page).toContain("private playlists, likes, and listening history are not included");
    expect(page).toContain("private user libraries remain excluded");
    expect(router).not.toContain("from(likedSongs)");
    expect(router).not.toContain("from(listeningHistory)");
  });
});
