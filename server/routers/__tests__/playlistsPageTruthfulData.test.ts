/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(import.meta.dirname, "../../..");
const pageSource = readFileSync(resolve(root, "client/src/pages/Playlists.tsx"), "utf8");
const routerSource = readFileSync(resolve(root, "server/routers/playlist.ts"), "utf8");

describe("account-owned playlists page", () => {
  it("reads and creates playlists through authenticated server procedures", () => {
    expect(pageSource).toContain("trpc.playlist.getAll.useQuery");
    expect(pageSource).toContain("trpc.playlist.create.useMutation");
    expect(pageSource).toContain("utils.playlist.getAll.invalidate()");
    expect(routerSource).toContain("eq(playlists.userId, ctx.user.id)");
    expect(routerSource).toContain("userId: ctx.user.id");
  });

  it("presents truthful loading, error, and empty states without simulated playback or likes", () => {
    expect(pageSource).toContain("Your account-owned playlists could not be loaded");
    expect(pageSource).toContain("No playlists yet");
    expect(pageSource).toContain("authorized to save");
    expect(pageSource).not.toContain("demoPlaylists");
    expect(pageSource).not.toContain("likedTracks");
    expect(pageSource).not.toContain("onPlay");
  });
});
