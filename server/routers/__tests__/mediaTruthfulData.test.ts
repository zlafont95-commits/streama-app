import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const videos = readFileSync(resolve(root, "client/src/pages/Videos.tsx"), "utf8");
const podcasts = readFileSync(resolve(root, "client/src/pages/Podcasts.tsx"), "utf8");
const music = readFileSync(resolve(root, "client/src/pages/Music.tsx"), "utf8");
const card = readFileSync(resolve(root, "client/src/components/ContentCard.tsx"), "utf8");
const player = readFileSync(resolve(root, "client/src/components/MediaPlayer.tsx"), "utf8");
const layout = readFileSync(resolve(root, "client/src/components/YouTubeLayout.tsx"), "utf8");

describe("truthful live media views", () => {
  it("uses real-time invalidation and truthful empty states for videos and podcasts", () => {
    for (const source of [videos, podcasts]) {
      expect(source).toContain("useContentUpdates");
      expect(source).toContain("invalidate()");
      expect(source).toContain("No published");
      expect(source).not.toContain("via.placeholder.com");
      expect(source).not.toContain("console.log('Playing:'");
    }
    expect(videos).not.toContain("'Untitled'");
    expect(videos).not.toContain("'Unknown Channel'");
    expect(videos).not.toContain("@ts-nocheck");
    expect(videos).toContain("creatorCatalog.getPlaybackUrl.fetch");
    expect(videos).toContain("playApprovedVideo");
    expect(videos).toContain("addVideoToPlaylist");
    expect(videos).toContain('type: "video"');
    expect(podcasts).not.toContain("'Untitled'");
    expect(podcasts).not.toContain("'Unknown Host'");
    expect(podcasts).not.toContain("@ts-nocheck");
    expect(podcasts).toContain("creatorCatalog.getPlaybackUrl.fetch");
    expect(podcasts).toContain("playApprovedPodcast");
    expect(podcasts).toContain("addPodcastToPlaylist");
    expect(podcasts).toContain('type: "podcast"');
  });

  it("keeps the Music route truthful until a published track catalog is available", () => {
    expect(music).toContain("useContentUpdates('track', refreshMusic)");
    expect(music).toContain("No published tracks are available yet.");
    expect(music).not.toContain("via.placeholder.com");
    expect(music).not.toContain("Now playing:");
    expect(music).not.toContain("likedTracks");
    expect(music).not.toContain("'Untitled'");
    expect(music).not.toContain("'Unknown Artist'");
    expect(music).not.toContain("@ts-nocheck");
    expect(music).toContain("creatorCatalog.getPlaybackUrl.fetch");
    expect(music).toContain("playApprovedTrack");
    expect(music).toContain("addTrackToPlaylist");
    expect(music).toContain('type: "track"');
  });

  it("does not present controls when a content card has no connected action", () => {
    expect(card).toContain("isHovered && (onPlay || onLike || onMore)");
    expect(card).toContain("{onPlay && <Button");
    expect(card).toContain("{onLike && <Button");
    expect(card).toContain("{onMore && <Button");
  });

  it("does not use fabricated third-party avatar or artwork placeholders in shared UI", () => {
    expect(player).toContain("title = 'Nothing playing'");
    expect(player).toContain("Artwork unavailable");
    expect(player).not.toContain("via.placeholder.com");
    expect(layout).not.toContain("pravatar.cc");
  });
});
