import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const source = readFileSync(resolve(import.meta.dirname, "../../../client/src/pages/LikedSongs.tsx"), "utf8");

describe("Liked Songs truthful state", () => {
  it("uses the persisted list contract and unlike mutation without fabricated media actions or artwork", () => {
    expect(source).toContain("likedSongs.data?.songs ?? []");
    expect(source).toContain("trpc.likedSongs.unlike.useMutation");
    expect(source).toContain("Artwork unavailable");
    expect(source).not.toContain("via.placeholder.com");
    expect(source).not.toContain("Now playing:");
    expect(source).not.toContain("Added to playlist:");
  });
});
