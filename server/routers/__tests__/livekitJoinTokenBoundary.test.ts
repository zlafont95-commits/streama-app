/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  isLiveKitConfigured: vi.fn(),
  issueLiveKitJoinToken: vi.fn(),
}));

vi.mock("../../db", () => ({ getDb: mocks.getDb }));
vi.mock("../../services/livekitService", () => ({
  isLiveKitConfigured: mocks.isLiveKitConfigured,
  issueLiveKitJoinToken: mocks.issueLiveKitJoinToken,
}));

import { videoCallRouter } from "../videoCall";

function caller() {
  return videoCallRouter.createCaller({
    user: { id: 42, name: "Participant", role: "user" },
  } as never);
}

function databaseWithSelectResults(...resultSets: unknown[][]) {
  const select = vi.fn(() => {
    const result = resultSets.shift() ?? [];
    const resolved = Promise.resolve(result);
    const selection = {
      limit: vi.fn(async () => result),
      then: resolved.then.bind(resolved),
    };
    return {
      from: vi.fn(() => ({ where: vi.fn(() => selection) })),
    };
  });
  const where = vi.fn(async () => undefined);
  const update = vi.fn(() => ({ set: vi.fn(() => ({ where })) }));
  return { select, update, where };
}

describe("LiveKit join token boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not issue a token when the caller has not accepted the invitation", async () => {
    const db = databaseWithSelectResults([{ id: 9, status: "pending" }]);
    mocks.getDb.mockResolvedValue(db);

    await expect(caller().getJoinToken({ callId: 9 })).rejects.toMatchObject({
      code: "FORBIDDEN",
      message: "Accept this call invitation before joining.",
    });
    expect(mocks.issueLiveKitJoinToken).not.toHaveBeenCalled();
  });

  it("does not issue a token for an accepted participant until the host activates the call", async () => {
    const db = databaseWithSelectResults(
      [{ id: 9, status: "accepted" }],
      [{ id: 9, roomName: "streama-call-opaque", status: "waiting" }],
    );
    mocks.getDb.mockResolvedValue(db);

    await expect(caller().getJoinToken({ callId: 9 })).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "The host must start this call before you can join.",
    });
    expect(mocks.issueLiveKitJoinToken).not.toHaveBeenCalled();
  });

  it("issues a server-side room-scoped token only for an accepted participant in an active call and records the join", async () => {
    const db = databaseWithSelectResults(
      [{ id: 9, status: "accepted" }],
      [{ id: 9, roomName: "streama-call-3fa85f64-5717-4562-b3fc-2c963f66afa6", status: "active" }],
      [{ userId: 42 }],
    );
    const issued = { token: "signed-livekit-token", serverUrl: "wss://streama.livekit.cloud", expiresInSeconds: 600 };
    mocks.getDb.mockResolvedValue(db);
    mocks.issueLiveKitJoinToken.mockResolvedValue(issued);

    await expect(caller().getJoinToken({ callId: 9 })).resolves.toEqual(issued);
    expect(mocks.issueLiveKitJoinToken).toHaveBeenCalledWith({
      identity: "streama-user-42",
      participantName: "Participant",
      roomName: "streama-call-3fa85f64-5717-4562-b3fc-2c963f66afa6",
    });
    expect(db.update).toHaveBeenCalledTimes(1);
    expect(db.where).toHaveBeenCalledTimes(1);
  });

  it("reports configuration availability without exposing any credential material", async () => {
    mocks.isLiveKitConfigured.mockReturnValue(true);

    await expect(caller().configuration()).resolves.toEqual({ configured: true });
  });
});
