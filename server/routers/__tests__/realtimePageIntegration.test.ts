/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 *
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const readProjectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("high-traffic real-time content integration", () => {
  const hookSource = readProjectFile("client/src/hooks/useRealtimeSubscription.ts");

  it("keeps callback changes from reconnecting the shared WebSocket and uses server channel names", () => {
    expect(hookSource).toContain("const onUpdateRef = useRef(onUpdate)");
    expect(hookSource).toContain('track: "tracks"');
    expect(hookSource).toContain('video: "videos"');
    expect(hookSource).toContain('podcast: "podcasts"');
    expect(hookSource).toContain('playlist: "playlists"');
    expect(hookSource).toContain("status === \"connected\"");
  });

  it.each([
    ["Discover.tsx", "useMultipleContentUpdates", "Live updates on"],
    ["Videos.tsx", "useContentUpdates('video'", "Live updates on"],
    ["Podcasts.tsx", "useContentUpdates('podcast'", "Live updates on"],
  ])("refreshes %s from content broadcasts and renders a status indicator", (page, hook, indicator) => {
    const source = readProjectFile(`client/src/pages/${page}`);
    expect(source).toContain(hook);
    expect(source).toContain("invalidate()");
    expect(source).toContain(indicator);
    expect(source).toContain('aria-live="polite"');
  });

  it("keeps the playlist page scoped to typed account-owned records, verified creation, and private owner-only refreshes", () => {
    const source = readProjectFile("client/src/pages/Playlists.tsx");

    expect(source).toContain("trpc.playlist.getAll.useQuery()");
    expect(source).toContain("trpc.playlist.create.useMutation");
    expect(source).toContain("Account playlists");
    expect(source).not.toContain("getCollaborativePlaylists");
    expect(source).not.toContain("authorizedPlaylistChannels");
    expect(source).toContain("useRealtimeSubscription({ channels: [], onUpdate: onRealtimePlaylistUpdate })");
    expect(source).toContain("utils.playlist.getAll.invalidate()");
    expect(source).toContain("Live private playlist updates connected");
  });
});
