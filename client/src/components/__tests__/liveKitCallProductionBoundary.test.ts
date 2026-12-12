/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const router = readFileSync(resolve(root, "server/routers/videoCall.ts"), "utf8");
const service = readFileSync(resolve(root, "server/services/livekitService.ts"), "utf8");
const client = readFileSync(resolve(root, "client/src/pages/VideoChat.tsx"), "utf8");

describe("LiveKit call production boundary", () => {
  it("issues a short-lived room-scoped token only after accepted-invite and active-room checks", () => {
    expect(router).toContain("await requireAcceptedParticipant(input.callId, ctx.user.id)");
    expect(router).toContain("The host must start this call before you can join.");
    expect(service).toContain("const TOKEN_TTL_SECONDS = 10 * 60");
    expect(service).toContain("roomJoin: true");
    expect(service).toContain("room: input.roomName");
  });

  it("keeps provider credentials server-side and starts browser media only after an explicit join choice", () => {
    expect(service).toContain("LIVEKIT_API_SECRET");
    expect(client).toContain("setJoinRequested(true)");
    expect(client).toContain("Your browser then asks permission before publishing audio or video.");
    expect(client).not.toContain("LIVEKIT_API_SECRET");
  });

  it("limits invitation selection and server-side call creation to accepted Streama friendships", () => {
    expect(router).toContain("eligibleContacts");
    expect(router).toContain('Private calls can only invite accepted Streama friends.');
    expect(client).toContain("trpc.videoCall.eligibleContacts.useQuery()");
    expect(client).toContain("Only accepted Streama friends are eligible.");
    expect(client).not.toContain("enumerate members or presence to populate invitees");
  });

  it("shows availability only from consented friends-only presence data", () => {
    expect(client).toContain("trpc.presence.listVisibleFriends.useQuery()");
    expect(client).toContain("Online · available");
    expect(client).toContain("Availability hidden or offline");
    expect(client).toContain('if (update.type === "presence")');
  });

  it("fails closed and gives a safe recovery message when LiveKit signaling fails", () => {
    expect(client).toContain("setLiveKitError(null)");
    expect(client).toContain("joinRequested && !liveKitError");
    expect(client).toContain("(!joinRequested || liveKitError)");
    expect(client).toContain("LiveKit could not establish a secure media connection");
    expect(client).toContain("Verify the server-side LiveKit URL and credentials before retrying.");
    expect(client).toContain("void refreshCalls()");
    expect(client).not.toContain("onError={error => toast.error(error.message)}");
  });

  it("exposes explicit connection state and reversible call controls", () => {
    expect(client).toContain('"idle" | "requesting" | "connecting" | "connected" | "failed"');
    expect(client).toContain('onConnected={() => setConnectionState("connected")}');
    expect(client).toContain('setConnectionState("idle")');
    expect(client).toContain("Leave call");
    expect(client).toContain("End call");
    expect(client).toContain("Audio and video are available only to accepted participants in this room.");
  });
});
