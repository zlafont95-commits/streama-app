import { beforeEach, describe, expect, it, vi } from "vitest";

const { invokeLLM } = vi.hoisted(() => ({ invokeLLM: vi.fn() }));
const { transcribeAudio } = vi.hoisted(() => ({ transcribeAudio: vi.fn() }));
vi.mock("../_core/llm", () => ({ invokeLLM }));
vi.mock("../_core/voiceTranscription", () => ({ transcribeAudio }));

import { analyzeVoiceEmotion, generateVisualPromptFromVoice } from "./voiceAnalysis";

describe("voice analysis and creation services", () => {
  beforeEach(() => {
    invokeLLM.mockReset();
    transcribeAudio.mockReset();
    transcribeAudio.mockResolvedValue({ text: "A bright sunrise over the sea" });
  });

  it("normalizes transcription into emotion and tone data", async () => {
    invokeLLM.mockResolvedValue({ choices: [{ message: { content: JSON.stringify({ primaryEmotion: "joy", emotionScores: { joy: 92 }, tone: "uplifting", pace: "moderate", intensity: 70, confidence: 88 }) } }] });
    const result = await analyzeVoiceEmotion("https://example.com/voice.webm");
    expect(result?.transcription).toContain("sunrise");
    expect(result?.primaryEmotion).toBe("joy");
    expect(result?.confidence).toBe(88);
  });

  it("passes emotional context into visual prompt generation", async () => {
    invokeLLM.mockResolvedValue({ choices: [{ message: { content: "A luminous cinematic sunrise with joyful golden light" } }] });
    const result = await generateVisualPromptFromVoice("A sunrise", { transcription: "A sunrise", primaryEmotion: "joy", emotionScores: { joy: 90 }, tone: "uplifting", pace: "moderate", intensity: 75, confidence: 90 }, "cinematic");
    expect(result).toContain("joyful");
    expect(invokeLLM).toHaveBeenCalledTimes(1);
  });
});
