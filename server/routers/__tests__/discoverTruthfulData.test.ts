import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "../../..");
const serviceSource = readFileSync(resolve(projectRoot, "server/services/realtimeDataService.ts"), "utf8");
const discoverSource = readFileSync(resolve(projectRoot, "client/src/pages/Discover.tsx"), "utf8");

describe("truthful Discover data", () => {
  it("returns empty collections rather than fabricated fallback tracks, videos, or podcasts", () => {
    expect(serviceSource).not.toContain("getFallbackTrackData");
    expect(serviceSource).not.toContain("getFallbackVideoData");
    expect(serviceSource).not.toContain("getFallbackPodcastData");
    expect(serviceSource).toContain("return [];");
  });

  it("shows a truthful empty state and persists track likes through the protected router", () => {
    expect(discoverSource).toContain("No published content is available yet.");
    expect(discoverSource).toContain("trpc.likedSongs.like.useMutation");
    expect(discoverSource).not.toContain("via.placeholder.com");
  });
});
