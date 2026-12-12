/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (path: string) => readFileSync(resolve(root, path), "utf8");

function activeTsxSources(directory: string): string[] {
  return readdirSync(directory).flatMap(entry => {
    const absolute = resolve(directory, entry);
    if (statSync(absolute).isDirectory()) return entry === "__tests__" ? [] : activeTsxSources(absolute);
    return entry.endsWith(".tsx") ? [readFileSync(absolute, "utf8")] : [];
  });
}

describe("Streama glass visual system", () => {
  it("defines accessible glass surfaces with a reduced-motion fallback", () => {
    const styles = read("client/src/index.css");

    expect(styles).toContain(".glass-surface");
    expect(styles).toContain(".glass-card");
    expect(styles).toContain("backdrop-filter: blur(22px)");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
    expect(styles).toContain(".glass-interactive:hover");
  });

  it("maps inherited and legacy white text utilities onto the accessible Onyx palette", () => {
    const styles = read("client/src/index.css");

    expect(styles).toContain("--streama-text-primary: #FACC15");
    expect(styles).toContain("--streama-text-secondary: #C4B5FD");
    expect(styles).toContain('[class*="text-white"]');
    expect(styles).toContain('[class*="text-[#fff"]');
    expect(styles).toContain('[class*="text-[white"]');
    expect(styles).toContain('[class*="text-[rgb(255"]');
    expect(styles).toContain('[class*="text-"][class*="-50"]');
    expect(styles).toContain('[class*="text-"][class*="-100"]');
    expect(styles).toContain('[class*="text-"][class*="-200"]');
    expect(styles).toContain("color: var(--streama-text-primary) !important");
    expect(styles).toContain("color: var(--streama-text-secondary) !important");
    expect(styles).toContain("--sidebar-foreground: rgba(250, 204, 21, 0.86)");
  });

  it("keeps raw white inline typography out of active client source", () => {
    const activeSources = activeTsxSources(resolve(root, "client/src"));
    const rawWhiteText = /(?:color\s*:\s*["']?(?:white|#fff(?:fff)?))/i;

    for (const source of activeSources) expect(source).not.toMatch(rawWhiteText);
  });

  it("keeps arbitrary near-white text expressions out of active client source", () => {
    const activeSources = activeTsxSources(resolve(root, "client/src"));
    const arbitraryNearWhiteText = /text-\[[^\]]*(?:#(?:fff|ffffff|fefefe|fffffe|fdfdfd|fafafa)|rgba?\((?:25[0-5]|2[4-9][0-9])|hsla?\([^)]*,[^)]*,\s*(?:8[8-9]|9[0-9]|100)%|oklch\(0\.(?:8[8-9]|9[0-9]))/i;

    for (const source of activeSources) expect(source).not.toMatch(arbitraryNearWhiteText);
  });

  it("covers every active white or near-white utility role and keeps theme foreground tokens non-white", () => {
    const styles = read("client/src/index.css");
    const activeSources = activeTsxSources(resolve(root, "client/src"));
    const nearWhiteUtility = /\btext-(?:[a-z]+-(?:50|100|200)|white(?:\/[0-9]+)?|\[(?:#fff|white|rgb\(255))/i;
    const whiteForegroundToken = /--[a-z-]*foreground:\s*[^;]*(?:#(?:fff|ffffff)|oklch\(0\.9)/i;

    expect(activeSources.some(source => nearWhiteUtility.test(source))).toBe(true);
    expect(styles).toContain('[class*="text-white"]');
    expect(styles).toContain('[class*="text-[#fff"]');
    expect(styles).toContain('[class*="text-[white"]');
    expect(styles).toContain('[class*="text-[rgb(255"]');
    expect(styles).toContain('[class*="text-"][class*="-50"]');
    expect(styles).toContain('[class*="text-"][class*="-100"]');
    expect(styles).toContain('[class*="text-"][class*="-200"]');
    expect(styles).not.toMatch(whiteForegroundToken);
  });

  it("uses premium glass navigation surfaces throughout the shared application shell", () => {
    const shell = read("client/src/components/YouTubeLayout.tsx");

    expect(shell).toContain("streama-app-shell");
    expect(shell).toContain("glass-nav fixed top-0");
    expect(shell).toContain("glass-sidebar fixed left-0");
    expect(shell).toContain("streama-main-frame");
  });

  it("keeps sidebar favorite actions separate from navigation links", () => {
    const shell = read("client/src/components/YouTubeLayout.tsx");

    expect(shell).toContain("aria-label={`${isFavorite ? 'Remove' : 'Add'} ${item.label}");
    expect(shell).toContain("<div key={item.id} className=\"group relative\">");
    expect(shell).toContain("<Link\n                  href={item.route}");
    expect(shell).toContain("<Link\n                        key={item.id}\n                        href={item.route}");
    expect(shell).not.toContain("<Link key={item.id} href={item.route}>\n                        <button");
    expect(shell).toContain("href=\"/notifications\" aria-label={unreadCount");
    expect(shell).not.toContain("<Link href=\"/notifications\" aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : 'Notifications'}>\n                <Button");
  });

  it("does not regress to direct Link-wrapped buttons in the shared navigation shell", () => {
    const shell = read("client/src/components/YouTubeLayout.tsx");

    expect(shell).not.toMatch(/<Link[^>]*>\s*<(?:Button|button)/);
  });

  it("keeps direct interactive elements from nesting anywhere in active client TSX", () => {
    const activeSources = activeTsxSources(resolve(root, "client/src"));
    const directNestedInteractive = /<(?:Link|a|button|Button)[^>]*>\s*<(?:Link|a|button|Button)/;

    for (const source of activeSources) expect(source).not.toMatch(directNestedInteractive);
  });

  it("preserves the glass public Music experience without changing its truthful catalog controls", () => {
    const music = read("client/src/pages/Music.tsx");

    expect(music).toContain("glass-hero-panel");
    expect(music).toContain("glass-control-panel");
    expect(music).toContain("No published tracks are available yet.");
    expect(music).toContain("Filter published tracks by title or artist");
    expect(music).toContain("getPlaybackUrl.fetch");
  });

  it("preserves the glass public Video experience without changing its truthful catalog controls", () => {
    const videos = read("client/src/pages/Videos.tsx");

    expect(videos).toContain("glass-hero-panel");
    expect(videos).toContain("glass-control-panel");
    expect(videos).toContain("No published videos are available yet.");
    expect(videos).toContain("Filter published videos by title or channel");
    expect(videos).toContain("getPlaybackUrl.fetch");
  });

  it("preserves the glass public Podcast experience without changing its truthful catalog controls", () => {
    const podcasts = read("client/src/pages/Podcasts.tsx");

    expect(podcasts).toContain("glass-hero-panel");
    expect(podcasts).toContain("glass-control-panel");
    expect(podcasts).toContain("No published podcasts are available yet.");
    expect(podcasts).toContain("Filter published podcasts by title or host");
    expect(podcasts).toContain("getPlaybackUrl.fetch");
  });

  it("preserves the glass public search experience without exposing private libraries", () => {
    const search = read("client/src/pages/AdvancedSearch.tsx");

    expect(search).toContain("glass-hero-panel");
    expect(search).toContain("glass-control-panel");
    expect(search).toContain("Your private playlists, likes, and listening history are not included.");
    expect(search).toContain("No public results found.");
    expect(search).toContain("private user libraries remain excluded.");
  });

  it("preserves the glass account-owned Playlist experience and its private update boundary", () => {
    const playlists = read("client/src/pages/Playlists.tsx");

    expect(playlists).toContain("glass-hero-panel");
    expect(playlists).toContain("glass-content-card");
    expect(playlists).toContain("Live private playlist updates");
    expect(playlists).toContain("account-owned playlists");
    expect(playlists).toContain("playlist.getAll.invalidate");
  });

  it("uses glass card framing and preserves an explicit unavailable-artwork state", () => {
    const card = read("client/src/components/ContentCard.tsx");

    expect(card).toContain("glass-card glass-interactive");
    expect(card).toContain("Artwork unavailable");
    expect(card).toContain("backdrop-blur-[2px]");
    expect(card).toContain("ACCENT_BADGES");
  });

  it("keeps the live-data home experience inside polished glass sections without fabricating catalog data", () => {
    const home = read("client/src/pages/Home.tsx");

    expect(home).toContain("glass-surface streama-home-hero mb-10");
    expect(home).toContain("glass-card streama-home-panel mb-8");
    expect(home).toContain("streama-home-metrics");
    expect(home).toContain("No published track catalog is available yet.");
    expect(home).toContain("trpc.realtimeContent.getTracks.useQuery()");
    expect(home).toContain("trpc.realtimeContent.getActivity.useQuery()");
  });

  it("keeps dashboard polish focused, navigable, and respectful of reduced motion", () => {
    const home = read("client/src/pages/Home.tsx");
    const launchpad = read("client/src/components/HomeFeatureLaunchpad.tsx");
    const styles = read("client/src/index.css");

    expect(home).toContain("streama-home-hero");
    expect(home).toContain('tracks.isSuccess ? trackItems.length : "—"');
    expect(home).toContain('playlists.isSuccess ? playlistItems.length : "—"');
    expect(home).toContain('videos.isSuccess ? videoItems.length : "—"');
    expect(launchpad).toContain('href="/discover"');
    expect(launchpad).toContain('href="/watch-party"');
    expect(launchpad).toContain('href="/creator-catalog"');
    expect(launchpad).toContain("Submissions stay private until approved for publication.");
    expect(styles).toContain(".streama-home-feature-card:focus-within");
    expect(styles).toContain(".streama-home-loading svg");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("keeps the public Discover experience polished while withholding unpublished catalog data", () => {
    const discover = read("client/src/pages/Discover.tsx");

    expect(discover).toContain("glass-surface mb-8");
    expect(discover).toContain("glass-card rounded-3xl");
    expect(discover).toContain("No published content is available yet.");
    expect(discover).toContain("trpc.realtimeContent.getPodcasts.useQuery()");
    expect(discover).toContain("liveUpdates.isConnected");
  });
});
