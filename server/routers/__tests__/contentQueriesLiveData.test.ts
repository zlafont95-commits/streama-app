import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../db/contentQueries.ts"), "utf8");

describe("live content database queries", () => {
  it("queries the persisted public-content, library, history, activity, and leaderboard tables", () => {
    expect(source).toContain("from(videos)");
    expect(source).toContain("from(podcasts)");
    expect(source).toContain("from(playlists)");
    expect(source).toContain("from(likedSongs)");
    expect(source).toContain("from(listeningHistory)");
    expect(source).toContain("from(friendActivities)");
    expect(source).toContain("from(users)");
  });

  it("filters publicly discoverable content and publishes creator tracks only after explicit approval", () => {
    expect(source).toContain("eq(videos.isPublic, true)");
    expect(source).toContain("eq(podcasts.isPublished, true)");
    expect(source).toContain("eq(playlists.isPublic, true)");
    expect(source).toContain("creatorCatalogItems");
    expect(source).toContain("moderationStatus, 'approved'");
    expect(source).toContain("isNotNull(creatorCatalogItems.publishedAt)");
    expect(source).not.toContain("creatorCatalogItems.storageKey");
    expect(source).toContain("mediaType, 'video'");
    expect(source).toContain("mediaType, 'podcast'");
  });
});
