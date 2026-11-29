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
import { realtimeManager } from "../../services/realtimeSubscriptions";

const readProjectFile = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("secure WebSocket realtime bridge", () => {
  it("emits a bridge event even before the legacy manager records a subscriber", () => {
    const events: Array<{ channel: string; message: { type: string } }> = [];
    const listener = (event: typeof events[number]) => events.push(event);
    realtimeManager.on("broadcast", listener);
    realtimeManager.broadcast("tracks", { type: "track" });
    realtimeManager.off("broadcast", listener);

    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ channel: "tracks", message: { type: "track" }, recipientCount: 0 });
  });

  it("uses the authenticated WebSocket endpoint and checks channel authorization server-side", () => {
    const serverSource = readProjectFile("server/websocket/wsServer.ts");
    const clientSource = readProjectFile("client/src/hooks/useRealtimeSubscription.ts");

    expect(serverSource).toContain('path: "/api/ws"');
    expect(serverSource).toContain("sdk.authenticateRequest");
    expect(serverSource).toContain("private async canSubscribe");
    expect(serverSource).toContain("realtimeManager.on(\"broadcast\", realtimeRelay)");
    expect(clientSource).toContain("/api/ws");
    expect(clientSource).toContain('received.type === "update"');
  });

  it("limits user-scoped delivery to the authenticated connection owner", () => {
    const serverSource = readProjectFile("server/websocket/wsServer.ts");

    expect(serverSource).toContain("if (connection.userId === userId)");
    expect(serverSource).toContain("isOwnChannel(channel, userId)");
    expect(serverSource).toContain('channel.startsWith("playlist:")');
  });

  it("uses socket lifecycle callbacks for cleanup without an in-process heartbeat interval", () => {
    const serverSource = readProjectFile("server/websocket/wsServer.ts");

    expect(serverSource).toContain('ws.on("close", () => this.handleDisconnect(clientId))');
    expect(serverSource).toContain('ws.on("error", error => {');
    expect(serverSource).toContain("this.handleDisconnect(clientId);");
    expect(serverSource).not.toContain("heartbeatInterval");
    expect(serverSource).not.toContain("startHeartbeat");
  });

  it("retains only verified private delivery primitives and no fabricated catalog or public-state broadcasters", () => {
    const realtimeSource = readProjectFile("server/services/realtimeSubscriptions.ts");

    expect(realtimeSource).toContain("broadcastCollaborativePlaylistUpdate");
    expect(realtimeSource).toContain("sendToUser");
    expect(realtimeSource).not.toContain("broadcastNewTrack");
    expect(realtimeSource).not.toContain("broadcastTrackUpdate");
    expect(realtimeSource).not.toContain("broadcastNewVideo");
    expect(realtimeSource).not.toContain("broadcastNewPodcast");
    expect(realtimeSource).not.toContain("broadcastNewPlaylist");
    expect(realtimeSource).not.toContain("broadcastActivity");
    expect(realtimeSource).not.toContain("broadcastLeaderboardUpdate");
    expect(realtimeSource).not.toContain("broadcastTrendingUpdate");
  });
});
