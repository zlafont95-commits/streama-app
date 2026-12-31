import { describe, expect, it } from "vitest";
import { sidecarCreativeRouter } from "./sidecarCreative";

function makeCaller(user: any = null) {
  return sidecarCreativeRouter.createCaller({
    req: {} as any,
    res: {} as any,
    user,
  });
}

describe("sidecarCreative router boundaries", () => {
  it("allows public capability checks without returning credentials", async () => {
    const status = await makeCaller().capabilities();
    expect(status).toHaveProperty("writing.available");
    expect(status).toHaveProperty("video.available");
    expect(status).toHaveProperty("video.quotaTrackingConfigured");
    expect(JSON.stringify(status)).not.toContain("test-gemini-key");
    expect(JSON.stringify(status)).not.toContain("test-storage-key");
  });

  it("requires a signed-in user before invoking video generation", async () => {
    await expect(makeCaller().generateVideo({
      prompt: "A light-filled glass greenhouse beneath a rainy evening sky",
      requestedDurationSeconds: 8,
    })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("validates prompt bounds before calling the generation service", async () => {
    const caller = makeCaller({ id: 1, role: "user" });
    await expect(caller.generateVideo({ prompt: "too short", requestedDurationSeconds: 8 }))
      .rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller.generateVideo({ prompt: "A valid cinematic prompt for this test", requestedDurationSeconds: 30 }))
      .rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
