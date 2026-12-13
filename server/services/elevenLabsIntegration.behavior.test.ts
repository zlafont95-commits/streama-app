import { describe, expect, it } from "vitest";
import { getModelForLanguage, getVoiceSettingsForEmotion } from "./elevenLabsIntegration";

describe("emotion-driven narration settings", () => {
  it("uses expressive settings for excitement and steadier settings for calm", () => {
    const excited = getVoiceSettingsForEmotion("excitement");
    const calm = getVoiceSettingsForEmotion("calm");

    expect(excited.stability).toBeLessThan(calm.stability);
    expect(excited.similarityBoost).toBeGreaterThan(calm.similarityBoost);
  });

  it("falls back to neutral settings for unknown emotions", () => {
    expect(getVoiceSettingsForEmotion("made-up-emotion")).toEqual(
      getVoiceSettingsForEmotion("neutral"),
    );
  });

  it("selects the multilingual model for non-English preferences", () => {
    expect(getModelForLanguage("en")).toBe("eleven_monolingual_v1");
    expect(getModelForLanguage("es")).toBe("eleven_multilingual_v2");
  });
});
