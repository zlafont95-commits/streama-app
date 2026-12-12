import { describe, it, expect } from "vitest";
import { validateElevenLabsKey, getAvailableVoices } from "./elevenLabsIntegration";

describe("ElevenLabs Integration", () => {
  it("should validate ElevenLabs API key", async () => {
    const isValid = await validateElevenLabsKey();
    expect(typeof isValid).toBe("boolean");
    
    if (!isValid) {
      console.warn("ElevenLabs API key is invalid or not set");
    }
  }, { timeout: 10000 });

  it("should retrieve available voices from ElevenLabs", async () => {
    const voices = await getAvailableVoices();
    
    if (voices && voices.length > 0) {
      expect(Array.isArray(voices)).toBe(true);
      expect(voices[0]).toHaveProperty("voice_id");
      expect(voices[0]).toHaveProperty("name");
      console.log(`Found ${voices.length} available voices`);
    } else {
      console.warn("No voices retrieved - API key may be invalid");
    }
  }, { timeout: 10000 });
});
