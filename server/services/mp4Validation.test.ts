import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validatePlayableMp4 } from "./mp4Validation";

const validMp4 = readFileSync(new URL("./fixtures/valid-test-video.mp4", import.meta.url));

describe("playable MP4 validation", () => {
  it("requires real MP4 container metadata and decodes the complete video stream", async () => {
    await expect(validatePlayableMp4(validMp4, Date.now() + 10_000)).resolves.toMatchObject({
      codec: "h264",
      width: 32,
      height: 32,
      durationSeconds: 1,
    });
  }, 15_000);

  it("rejects a fake ftyp header that has no valid playable media", async () => {
    const fakeHeader = Buffer.concat([Buffer.from("0000ftypisom"), Buffer.alloc(256)]);
    await expect(validatePlayableMp4(fakeHeader, Date.now() + 10_000)).rejects.toThrow();
  }, 15_000);

  it("stops before invoking ffprobe after the absolute deadline", async () => {
    await expect(validatePlayableMp4(validMp4, Date.now() - 1)).rejects.toThrow(/deadline/);
  });
});
