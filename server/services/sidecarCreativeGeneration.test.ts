import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  env: {
    cookieSecret: "test-session-secret-with-at-least-32-bytes",
    geminiApiKey: "test-gemini-key",
    sidecarWritingModel: "gemini-3.8-flash",
    sidecarVideoModel: "gemini-omni-1.2-flash",
    forgeApiUrl: "https://storage.example.test/",
    forgeApiKey: "test-storage-key",
  },
  storagePut: vi.fn(),
  storageGet: vi.fn(),
}));

vi.mock("../_core/env", () => ({ ENV: mocks.env }));
vi.mock("../storage", () => ({ storagePut: mocks.storagePut, storageGet: mocks.storageGet }));

import { TRPCError } from "@trpc/server";
import {
  generateSidecarVideo,
  getSidecarCreativeCapabilities,
} from "./sidecarCreativeGeneration";

describe("Sidecar creative video generation", () => {
  beforeEach(() => {
    Object.assign(mocks.env, {
      geminiApiKey: "test-gemini-key",
      cookieSecret: "test-session-secret-with-at-least-32-bytes",
      sidecarWritingModel: "gemini-3.8-flash",
      sidecarVideoModel: "gemini-omni-1.2-flash",
      forgeApiUrl: "https://storage.example.test/",
      forgeApiKey: "test-storage-key",
    });
    mocks.storagePut.mockReset().mockImplementation(async key => ({ key, url: "https://storage.example.test/object" }));
    mocks.storageGet.mockReset().mockImplementation(async key => ({ key, url: "https://signed.example.test/video?token=private" }));
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => vi.unstubAllGlobals());

  it("reports provider readiness without revealing configured secrets", () => {
    expect(getSidecarCreativeCapabilities()).toEqual({
      writing: { available: true, provider: "Google Gemini API", model: "gemini-3.8-flash" },
      video: {
        available: true,
        provider: "Google Gemini API",
        model: "gemini-omni-1.2-flash",
        storageAvailable: true,
        privateSigningAvailable: true,
      },
    });
  });

  it("requires both Gemini and managed-storage configuration", async () => {
    mocks.env.geminiApiKey = "";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({
      available: false,
      reason: "configure_gemini_api_key",
      storageAvailable: true,
    });
    await expect(generateSidecarVideo({ userId: 12, prompt: "A cinematic sequence of a paper boat on a river", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("stores only a provider-returned playable MP4 and returns a signed retrieval URL", async () => {
    const mp4 = Buffer.concat([Buffer.from("0000ftypisom"), Buffer.alloc(256)]);
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({
      status: "completed",
      output_video: { data: mp4.toString("base64") },
    }), { status: 200, headers: { "content-type": "application/json" } }));

    const result = await generateSidecarVideo({
      userId: 7,
      prompt: "A glass lantern floats over a quiet blue ocean at dusk",
      requestedDurationSeconds: 8,
    });

    expect(result).toMatchObject({
      status: "generated",
      source: "live_provider",
      provider: "Google Gemini API",
      model: "gemini-omni-1.2-flash",
      mediaType: "video/mp4",
      byteLength: mp4.length,
    });
    expect(result.videoUrl).toMatch(/^\/manus-storage\/sidecar%2F7%2Fvideo%2F[0-9a-f-]+\.mp4\?expires=\d{10}&signature=[a-f0-9]{64}$/);
    expect(result).not.toHaveProperty("storageKey");
    const storedKey = decodeURIComponent(new URL(result.videoUrl, "https://streama.example.test").pathname.split("/manus-storage/")[1]);
    expect(mocks.storagePut).toHaveBeenCalledOnce();
    expect(mocks.storagePut).toHaveBeenCalledWith(storedKey, mp4, "video/mp4");
    expect(mocks.storageGet).not.toHaveBeenCalled();
    const [url, request] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect(new Headers(request?.headers).get("x-goog-api-key")).toBe("test-gemini-key");
    expect(String(request?.body)).toContain("approximately 8 seconds long");
  });

  it("downloads URI-delivered MP4 output only from the Google API origin", async () => {
    const mp4 = Buffer.concat([Buffer.from("0000ftypisom"), Buffer.alloc(512)]);
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({
        status: "completed",
        output_video: { uri: "https://generativelanguage.googleapis.com/v1beta/files/video-1:download?alt=media" },
      }), { status: 200 }))
      .mockResolvedValueOnce(new Response(mp4, { status: 200, headers: { "content-type": "video/mp4" } }));

    const result = await generateSidecarVideo({ userId: 5, prompt: "A quiet forest path lit by warm lanterns at dusk", requestedDurationSeconds: 8 });
    expect(result.source).toBe("live_provider");
    expect(mocks.storagePut).toHaveBeenCalledWith(expect.stringMatching(/^sidecar\/5\/video\/[0-9a-f-]+\.mp4$/), mp4, "video/mp4");
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(2);
    expect(new Headers(vi.mocked(fetch).mock.calls[1][1]?.headers).get("x-goog-api-key")).toBe("test-gemini-key");
  });

  it("rejects provider media URLs on other origins without fetching them", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({
      status: "completed",
      output_video: { uri: "https://attacker.example.test/collect" },
    }), { status: 200 }));

    await expect(generateSidecarVideo({ userId: 5, prompt: "A quiet forest path lit by warm lanterns at dusk", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(vi.mocked(fetch)).toHaveBeenCalledOnce();
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("does not store malformed provider output or claim successful generation", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({
      status: "completed",
      output_video: { data: Buffer.from("not a video").toString("base64") },
    }), { status: 200 }));

    await expect(generateSidecarVideo({ userId: 4, prompt: "A slow camera move across a sunlit forest clearing", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("surfaces provider failures without fabricating a video", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("provider failed", { status: 503 }));
    await expect(generateSidecarVideo({ userId: 4, prompt: "A slow camera move across a sunlit forest clearing", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "BAD_GATEWAY" });
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("fails closed if managed storage cannot save the provider result", async () => {
    const mp4 = Buffer.concat([Buffer.from("0000ftypisom"), Buffer.alloc(128)]);
    vi.mocked(fetch).mockResolvedValueOnce(new Response(JSON.stringify({ output_video: { data: mp4.toString("base64") } }), { status: 200 }));
    mocks.storagePut.mockRejectedValueOnce(new Error("storage unavailable"));

    await expect(generateSidecarVideo({ userId: 9, prompt: "An illuminated train passing through a snowy mountain at night", requestedDurationSeconds: 12 }))
      .rejects.toMatchObject({ code: "INTERNAL_SERVER_ERROR" });
  });

  it("requires a strong server signing secret before generating or storing video", async () => {
    mocks.env.cookieSecret = "too-short";
    expect(getSidecarCreativeCapabilities().video).toMatchObject({
      available: false,
      reason: "configure_storage_signing_secret",
      privateSigningAvailable: false,
    });

    await expect(generateSidecarVideo({ userId: 3, prompt: "A light-filled greenhouse under a silver moon", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "PRECONDITION_FAILED" });
    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });

  it("throws a typed provider setup error when storage is not configured", async () => {
    mocks.env.forgeApiKey = "";
    const capabilities = getSidecarCreativeCapabilities();
    expect(capabilities.video).toMatchObject({ available: false, reason: "configure_managed_storage" });
    await expect(generateSidecarVideo({ userId: 9, prompt: "An illuminated train passing through a snowy mountain at night", requestedDurationSeconds: 12 }))
      .rejects.toBeInstanceOf(TRPCError);
    expect(mocks.storagePut).not.toHaveBeenCalled();
  });
});
