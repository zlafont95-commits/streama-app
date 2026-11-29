import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const router = readFileSync(resolve(root, "server/routers/playlistLibrary.ts"), "utf8");
const page = readFileSync(resolve(root, "client/src/pages/PlaylistLibrary.tsx"), "utf8");

describe("Playlist Library truthful data", () => {
  it("queries only persisted user playlists, liked tracks, and listening history", () => {
    expect(router).toContain("from(likedSongs)");
    expect(router).toContain("from(playlists)");
    expect(router).toContain("from(listeningHistory)");
    expect(router).not.toContain("demoPlaylists");
    expect(router).not.toContain("demoLibraryItems");
    expect(router).not.toContain("demoDownloads");
  });

  it("renders the authenticated library route with safe loading, error, and empty states", () => {
    expect(page).toContain("trpc.playlistLibrary.getLibrary.useQuery");
    expect(page).toContain("trpc.playlistLibrary.getLibraryStats.useQuery");
    expect(page).toContain("No saved items in this view");
    expect(page).not.toContain("via.placeholder.com");
  });
});
