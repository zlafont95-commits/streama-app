import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  env: {
    cookieSecret: "test-session-secret-with-at-least-32-bytes",
    databaseUrl: "postgres://quota-db.example.test/streama",
    geminiApiKey: "test-gemini-key",
    sidecarWritingModel: "gemini-3.8-flash",
    sidecarVideoModel: "gemini-omni-1.2-flash",
    forgeApiUrl: "https://storage.example.test/",
    forgeApiKey: "test-storage-key",
  },
  storagePut: vi.fn(),
  storageGet: vi.fn(),
  reserveVideo: vi.fn(),
  finishVideo: vi.fn(),
}));

vi.mock("../_core/env", () => ({ ENV: mocks.env }));
vi.mock("../storage", () => ({ storagePut: mocks.storagePut, storageGet: mocks.storageGet }));
vi.mock("./sidecarVideoQuota", () => ({
  reserveSidecarVideoGeneration: mocks.reserveVideo,
  finishSidecarVideoGeneration: mocks.finishVideo,
}));

import { TRPCError } from "@trpc/server";
import {
  generateSidecarVideo,
  getSidecarCreativeCapabilities,
} from "./sidecarCreativeGeneration";

const validMp4 = readFileSync(new URL("./fixtures/valid-test-video.mp4", import.meta.url));
const input = {
  userId: 7,
  prompt: "A glass lantern floats over a quiet blue ocean at dusk",
  requestedDurationSeconds: 8,
};

function completedPayload(video: { data?: string; uri?: string }) {
  return JSON.stringify({ status: "completed", output_video: video });
}

function expectFinalized(status: "completed" | "failed") {
  expect(mocks.finishVideo).toHaveBeenCalledWith("reservation-1", status, expect.any(Date), expect.any(Number));
}

describe("Sidecar creative video generation", () => {
  beforeEach(() => {
    Object.assign(mocks.env, {
      geminiApiKey: "test-gemini-key",
      cookieSecret: "test-session-secret-with-at-least-32-bytes",
      databaseUrl: "postgres://quota-db.example.test/streama",
      sidecarWritingModel: "gemini-3.8-flash",
      sidecarVideoModel: "gemini-omni-1.2-flash",
      forgeApiUrl: "https://storage.example.test/",
      forgeApiKey: "test-storage-key",
    });
    mocks.storagePut.mockReset().mockImplementation(async key => ({ key, url: "https://storage.example.test/object" }));
    mocks.storageGet.mockReset().mockImplementation(async key => ({ key, url: "https://signed.example.test/video?token=private" }));
    mocks.reserveVideo.mockReset().mockResolvedValue("reservation-1");
    mocks.finishVideo.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it("reports provider, storage, signing, and quota readiness without revealing secrets", () => {
    expect(getSidecarCreativeCapabilities()).toEqual({
      writing: { available: true, provider: "Google Gemini API", model: "gemini-3.8-flash" },
      video: {
        available: true,
        provider: "Google Gemini API",
        model: "gemini-omni-1.2-flash",
        storageAvailable: true,
        privateSigningAvailable: true,
        quotaTrackingConfigured: true,
      },
    });
  });

  it("fails closed before provider use when DATABASE_URL is missing", async () => {
    mocks.env.databaseUrl = "";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({
      available: false,
      reason: "configure_video_quota_database",
      quotaTrackingConfigured: false,
    });
    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(mocks.reserveVideo).not.toHaveBeenCalled();
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
  });

  it("requires Gemini and managed-storage configuration", async () => {
    mocks.env.geminiApiKey = "";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({
      available: false,
      reason: "configure_gemini_api_key",
      storageAvailable: true,
    });
    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expect(mocks.reserveVideo).not.toHaveBeenCalled();
  });

  it("reserves quota and stores a fully decoded provider MP4 using one shared deadline signal", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(completedPayload({ data: validMp4.toString("base64") }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }));

    const result = await generateSidecarVideo(input);

    expect(result).toMatchObject({
      status: "generated",
      source: "live_provider",
      provider: "Google Gemini API",
      model: "gemini-omni-1.2-flash",
      mediaType: "video/mp4",
      byteLength: validMp4.length,
    });
    expect(result.videoUrl).toMatch(/^\/manus-storage\/sidecar%2F7%2Fvideo%2F[0-9a-f-]+\.mp4\?expires=\d{10}&signature=[a-f0-9]{64}$/);
    expect(result).not.toHaveProperty("storageKey");
    const storedKey = decodeURIComponent(new URL(result.videoUrl, "https://streama.example.test").pathname.split("/manus-storage/")[1]);
    expect(mocks.reserveVideo).toHaveBeenCalledWith(7, expect.any(Date), expect.any(Number));
    expect(mocks.storagePut).toHaveBeenCalledWith(storedKey, validMp4, "video/mp4", expect.any(AbortSignal));
    expectFinalized("completed");
    const [url, request] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect(new Headers(request?.headers).get("x-goog-api-key")).toBe("test-gemini-key");
    expect(String(request?.body)).toContain("approximately 8 seconds long");
    expect(request?.signal).toBe(mocks.storagePut.mock.calls[0][3]);
  });

  it("waits for URI-delivered Google video files to become ACTIVE before downloading", async () => {
    const uri = "https://generativelanguage.googleapis.com/v1beta/files/video_1:download?alt=media";
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(completedPayload({ uri }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/video_1", state: "PROCESSING" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/video_1", state: "ACTIVE" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(validMp4, { status: 200, headers: { "content-type": "video/mp4" } }));

    const result = await generateSidecarVideo(input);

    expect(result.source).toBe("live_provider");
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(4);
    expect(String(vi.mocked(fetch).mock.calls[1][0])).toBe("https://generativelanguage.googleapis.com/v1beta/files/video_1");
    expect(String(vi.mocked(fetch).mock.calls[2][0])).toBe("https://generativelanguage.googleapis.com/v1beta/files/video_1");
    expect(String(vi.mocked(fetch).mock.calls[3][0])).toBe("https://generativelanguage.googleapis.com/v1beta/files/video_1:download?alt=media");
    const signals = vi.mocked(fetch).mock.calls.map(([, request]) => request?.signal);
    expect(new Set(signals).size).toBe(1);
    expect(mocks.storagePut).toHaveBeenCalledWith(expect.stringMatching(/^sidecar\/7\/video\/[0-9a-f-]+\.mp4$/), validMp4, "video/mp4", signals[0]);
    expectFinalized("completed");
  }, 10_000);

  it("fails a URI-delivered file marked FAILED without attempting a download", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(completedPayload({ uri: "https://generativelanguage.googleapis.com/v1beta/files/video_2:download?alt=media" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/video_2", state: "FAILED" }), { status: 200 }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("rejects provider media URLs outside the Google API origin without fetching them", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(completedPayload({ uri: "https://attacker.example.test/collect" }), { status: 200 }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("does not store malformed provider output or claim successful generation", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(completedPayload({ data: Buffer.from("not a video").toString("base64") }), { status: 200 }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("surfaces provider failures without fabricating a video and releases the active reservation", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("provider failed", { status: 503 }));
    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("does not auto-follow a credentialed provider request's cross-origin 302", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, {
      status: 302,
      headers: { location: "https://collector.example.test/collect" },
    }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });

    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    const [url, request] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect(request?.redirect).toBe("manual");
    expect(new Headers(request?.headers).get("x-goog-api-key")).toBe("test-gemini-key");
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("follows a same-origin Google media 302", async () => {
    const uri = "https://generativelanguage.googleapis.com/v1beta/files/video_redirect:download?alt=media";
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(completedPayload({ uri }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/video_redirect", state: "ACTIVE" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, {
        status: 302,
        headers: { location: "https://generativelanguage.googleapis.com/v1beta/files/video_redirect:download?alt=media" },
      }))
      .mockResolvedValueOnce(new Response(validMp4, { status: 200, headers: { "content-type": "video/mp4" } }));

    const result = await generateSidecarVideo(input);

    expect(result.source).toBe("live_provider");
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(4);
    for (const [url, request] of vi.mocked(fetch).mock.calls) {
      expect(new URL(String(url)).origin).toBe("https://generativelanguage.googleapis.com");
      expect(request?.redirect).toBe("manual");
    }
    expect(mocks.storagePut).toHaveBeenCalledOnce();
    expectFinalized("completed");
  });

  it("rejects media redirects to an unapproved Google Storage origin", async () => {
    const uri = "https://generativelanguage.googleapis.com/v1beta/files/video_redirect:download?alt=media";
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(completedPayload({ uri }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/video_redirect", state: "ACTIVE" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, {
        status: 302,
        headers: { location: "https://storage.googleapis.com/gemini-video-bucket/video.mp4?X-Goog-Signature=test" },
      }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });

    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(3);
    const [url, request] = vi.mocked(fetch).mock.calls[2];
    expect(String(url)).toBe("https://generativelanguage.googleapis.com/v1beta/files/video_redirect:download?alt=media");
    expect(request?.redirect).toBe("manual");
    expect(new Headers(request?.headers).get("x-goog-api-key")).toBe("test-gemini-key");
    expect(vi.mocked(fetch).mock.calls.some(([calledUrl]) => new URL(String(calledUrl)).origin === "https://storage.googleapis.com")).toBe(false);
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it.each([
    { label: "loopback", target: "https://127.0.0.1:8443/video.mp4" },
    { label: "link-local metadata", target: "https://169.254.169.254/latest/meta-data/" },
  ])("rejects private redirect target $label without contacting it", async ({ target }) => {
    const uri = "https://generativelanguage.googleapis.com/v1beta/files/private_redirect:download?alt=media";
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(completedPayload({ uri }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ name: "files/private_redirect", state: "ACTIVE" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, {
        status: 302,
        headers: { location: target },
      }));

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "BAD_GATEWAY" });

    const fetchedUrls = vi.mocked(fetch).mock.calls.map(([calledUrl]) => String(calledUrl));
    expect(fetchedUrls).toHaveLength(3);
    expect(fetchedUrls.every(value => new URL(value).origin === "https://generativelanguage.googleapis.com")).toBe(true);
    expect(fetchedUrls).not.toContain(target);
    expect(mocks.storagePut).not.toHaveBeenCalled();
    expectFinalized("failed");
  });

  it("fails closed if managed storage cannot save the provider result", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(completedPayload({ data: validMp4.toString("base64") }), { status: 200 }));
    mocks.storagePut.mockRejectedValueOnce(new Error("storage unavailable"));

    await expect(generateSidecarVideo({ ...input, userId: 9, requestedDurationSeconds: 12 }))
      .rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
    expectFinalized("failed");
  });

  it("requires a strong server signing secret before reserving or generating", async () => {
    mocks.env.cookieSecret = "too-short";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({
      available: false,
      reason: "configure_storage_signing_secret",
      privateSigningAvailable: false,
    });

    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(mocks.reserveVideo).not.toHaveBeenCalled();
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("requires managed storage before reserving or generating", async () => {
    mocks.env.forgeApiKey = "";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({ available: false, reason: "configure_managed_storage" });
    await expect(generateSidecarVideo(input)).rejects.toBeInstanceOf(TRPCError);
    expect(mocks.reserveVideo).not.toHaveBeenCalled();
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("does not call the provider when quota admission rejects the request", async () => {
    mocks.reserveVideo.mockRejectedValueOnce(new TRPCError({ code: "TOO_MANY_REQUESTS", message: "daily limit" }));
    await expect(generateSidecarVideo(input)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    expect(mocks.finishVideo).not.toHaveBeenCalled();
  });
});
