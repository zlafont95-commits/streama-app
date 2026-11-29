/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  notifyOwner: vi.fn(),
  storageGet: vi.fn(),
  storagePut: vi.fn(),
}));

vi.mock("../../db", () => ({ getDb: mocks.getDb }));
vi.mock("../../storage", () => ({ storageGet: mocks.storageGet, storagePut: mocks.storagePut }));
vi.mock("../../_core/notification", () => ({ notifyOwner: mocks.notifyOwner }));

import { creatorCatalogRouter } from "../creatorCatalog";

function caller(role: "admin" | "user" = "user") {
  return creatorCatalogRouter.createCaller({ user: { id: 42, role } } as never);
}

function playbackDatabase(item: { id: number; mediaType: "track" | "video" | "podcast"; storageKey: string } | undefined) {
  const limit = vi.fn(async () => item ? [item] : []);
  return {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => ({ limit })),
      })),
    })),
  };
}

describe("creator catalog playback boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fails closed when catalog storage is unavailable", async () => {
    mocks.getDb.mockResolvedValue(null);

    await expect(caller().getPlaybackUrl({ id: 7 })).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR",
      message: "Catalog storage is unavailable.",
    });
    expect(mocks.storageGet).not.toHaveBeenCalled();
  });

  it("does not issue a URL when no approved, published catalog item matches", async () => {
    mocks.getDb.mockResolvedValue(playbackDatabase(undefined));

    await expect(caller().getPlaybackUrl({ id: 7 })).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "This media is unavailable for playback.",
    });
    expect(mocks.storageGet).not.toHaveBeenCalled();
  });

  it("issues a managed storage URL only after the approved-and-published database filter returns media", async () => {
    mocks.getDb.mockResolvedValue(playbackDatabase({ id: 7, mediaType: "video", storageKey: "creator/approved-video.webm" }));
    mocks.storageGet.mockResolvedValue({ url: "https://managed.example/signed-video" });

    await expect(caller().getPlaybackUrl({ id: 7 })).resolves.toEqual({
      mediaType: "video",
      url: "https://managed.example/signed-video",
    });
    expect(mocks.storageGet).toHaveBeenCalledWith("creator/approved-video.webm");
  });

  it("fails closed when pending-review storage is unavailable for an administrator", async () => {
    mocks.getDb.mockResolvedValue(null);

    await expect(caller("admin").pending()).rejects.toMatchObject({
      code: "INTERNAL_SERVER_ERROR",
      message: "Catalog storage is unavailable.",
    });
  });

  it("blocks non-administrators before any pending-review database lookup", async () => {
    mocks.getDb.mockResolvedValue(playbackDatabase(undefined));

    await expect(caller("user").pending()).rejects.toMatchObject({
      code: "FORBIDDEN",
      message: "Administrator access is required.",
    });
    expect(mocks.getDb).not.toHaveBeenCalled();
  });
});
