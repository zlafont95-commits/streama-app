import { describe, expect, it } from "vitest";
import { clampAudioTime, formatAudioTime, PLAYBACK_RATES } from "./audioPlayerUtils";

describe("audio player utilities", () => {
  it("formats audio time as minutes and seconds", () => {
    expect(formatAudioTime(0)).toBe("0:00");
    expect(formatAudioTime(65.8)).toBe("1:05");
    expect(formatAudioTime(Number.POSITIVE_INFINITY)).toBe("0:00");
  });

  it("clamps seek positions to the playable duration", () => {
    expect(clampAudioTime(-5, 100)).toBe(0);
    expect(clampAudioTime(42, 100)).toBe(42);
    expect(clampAudioTime(120, 100)).toBe(100);
    expect(clampAudioTime(42, 0)).toBe(0);
  });

  it("exposes the supported narration speeds in ascending order", () => {
    expect(PLAYBACK_RATES).toEqual([0.75, 1, 1.25, 1.5, 2]);
  });
});
