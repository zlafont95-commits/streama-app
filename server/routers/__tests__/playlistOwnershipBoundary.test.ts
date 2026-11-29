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
const routerSource = readFileSync(resolve(root, "server/routers/playlist.ts"), "utf8");
const pageSource = readFileSync(resolve(root, "client/src/pages/Playlists.tsx"), "utf8");
const updateProcedure = routerSource.slice(routerSource.indexOf("// Update a playlist"), routerSource.indexOf("// Delete a playlist"));
const deleteProcedure = routerSource.slice(routerSource.indexOf("// Delete a playlist"));

describe("playlist owner-mutation boundary", () => {
  it("checks authenticated ownership before updating or deleting a playlist", () => {
    expect(routerSource).toContain("and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id))");
    expect(routerSource).toContain("Playlist not found or access denied");
    expect(updateProcedure).toContain(".update(playlists)");
    expect(updateProcedure).toContain(".where(and(eq(playlists.id, input.id), eq(playlists.userId, ctx.user.id)))");
    expect(deleteProcedure).toContain("const ownedPlaylist");
    expect(deleteProcedure).toContain("eq(playlists.userId, ctx.user.id)");
    expect(deleteProcedure).toContain(".delete(playlists)");
  });

  it("provides authenticated edit and delete controls that invalidate only the account-owned playlist query", () => {
    expect(pageSource).toContain("trpc.playlist.update.useMutation");
    expect(pageSource).toContain("trpc.playlist.delete.useMutation");
    expect(pageSource).toContain("Edit playlist");
    expect(pageSource).toContain("Delete ${playlist.name}");
    expect(pageSource).toContain("utils.playlist.getAll.invalidate()");
  });

  it("emits only an owner-directed playlist invalidation after committed create, update, and delete mutations", () => {
    expect(routerSource).toContain("function sendPlaylistInvalidation(userId: number)");
    expect(routerSource).toContain('realtimeManager.sendToUser(String(userId), { type: "playlist", action: "updated", data: { source: "account_playlist" } })');
    expect(routerSource).toContain("sendPlaylistInvalidation(ctx.user.id);");
    expect(routerSource).not.toContain("realtimeManager.broadcast(\"playlist");
    expect(pageSource).toContain("useRealtimeSubscription({ channels: [], onUpdate: onRealtimePlaylistUpdate })");
    expect(pageSource).toContain("if (typeof update === 'object' && update !== null && 'type' in update && update.type === 'playlist') refreshPlaylists()");
    expect(pageSource).toContain("Live private playlist updates connected");
  });
});
