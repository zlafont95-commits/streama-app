import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";

export interface NarratorVoice {
  id: string;
  name: string;
  gender: "male" | "female" | "neutral";
  accent: string;
  style: "professional" | "dramatic" | "conversational" | "whisper";
}

export const AVAILABLE_VOICES: NarratorVoice[] = [
  {
    id: "narrator-1",
    name: "James",
    gender: "male",
    accent: "British",
    style: "professional",
  },
  {
    id: "narrator-2",
    name: "Sarah",
    gender: "female",
    accent: "American",
    style: "dramatic",
  },
  {
    id: "narrator-3",
    name: "Alex",
    gender: "neutral",
    accent: "American",
    style: "conversational",
  },
  {
    id: "narrator-4",
    name: "Emma",
    gender: "female",
    accent: "British",
    style: "professional",
  },
  {
    id: "narrator-5",
    name: "Marcus",
    gender: "male",
    accent: "American",
    style: "dramatic",
  },
];

export interface AudioSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  emotionalContext: string;
  voiceSettings: {
    pitch: number; // -20 to 20
    speed: number; // 0.5 to 2.0
    volume: number; // 0 to 100
  };
}

/**
 * Generate narration script with emotional context and timing
 */
export async function generateNarrationScript(
  bookText: string,
  bookTitle: string,
  narrator: NarratorVoice
): Promise<AudioSegment[] | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an expert audiobook producer. Analyze the given text and create a narration script with emotional context and voice settings.

For each paragraph or significant section, provide:
1. The text to narrate
2. Emotional context (joy, sadness, anger, fear, excitement, calm, etc.)
3. Voice settings (pitch adjustment, speed, volume)

Return a JSON array where each object has:
- text: string (the paragraph to narrate)
- emotionalContext: string (primary emotion)
- voiceSettings: { pitch: number (-20 to 20), speed: number (0.5 to 2.0), volume: number (0 to 100) }

Narrator profile: ${narrator.name}, ${narrator.gender}, ${narrator.accent} accent, ${narrator.style} style.
Adjust voice settings to match the emotional tone of the text.`,
        },
        {
          role: "user",
          content: `Create a narration script for this book excerpt:

Title: "${bookTitle}"

Text:
${bookText.substring(0, 2000)}

Provide the narration script as a JSON array.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "narration_script",
          strict: true,
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                emotionalContext: { type: "string" },
                voiceSettings: {
                  type: "object",
                  properties: {
                    pitch: { type: "number" },
                    speed: { type: "number" },
                    volume: { type: "number" },
                  },
                  required: ["pitch", "speed", "volume"],
                },
              },
              required: ["text", "emotionalContext", "voiceSettings"],
            },
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);

      // Convert to AudioSegment format with timing
      let currentTime = 0;
      const segments: AudioSegment[] = parsed.map((segment: any, index: number) => {
        const estimatedDuration = (segment.text.split(" ").length / 150) * 60; // Estimate based on word count
        const audioSegment: AudioSegment = {
          id: `segment-${index}`,
          text: segment.text,
          startTime: currentTime,
          endTime: currentTime + estimatedDuration,
          emotionalContext: segment.emotionalContext,
          voiceSettings: {
            pitch: segment.voiceSettings.pitch || 0,
            speed: segment.voiceSettings.speed || 1.0,
            volume: segment.voiceSettings.volume || 100,
          },
        };
        currentTime += estimatedDuration;
        return audioSegment;
      });

      return segments;
    }

    return null;
  } catch (error) {
    console.error("[Audio Narration] Error generating script:", error);
    return null;
  }
}

/**
 * Generate visual prompts synchronized with audio segments
 */
export async function generateSyncedVisualPrompts(
  audioSegments: AudioSegment[],
  bookTitle: string,
  bookGenre: string
): Promise<
  Array<{
    segmentId: string;
    visualPrompt: string;
    emotionalTone: string;
    visualStyle: string;
  }> | null
> {
  try {
    const segmentSummaries = audioSegments
      .map(
        (seg, idx) =>
          `[${idx}] "${seg.text.substring(0, 100)}..." - Emotion: ${seg.emotionalContext}`
      )
      .join("\n");

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an expert visual storyteller. For each narration segment, create a detailed visual prompt that matches the emotional context and narrative content.

Return a JSON array where each object has:
- segmentId: string (the segment identifier)
- visualPrompt: string (detailed visual description for image generation)
- emotionalTone: string (primary emotion)
- visualStyle: string (cinematic, illustrated, abstract, impressionistic, photorealistic)

Make visuals cinematic and immersive, matching the emotional intensity of the narration.`,
        },
        {
          role: "user",
          content: `Create synchronized visual prompts for this audiobook narration:

Book: "${bookTitle}" (${bookGenre})

Narration segments:
${segmentSummaries}

Provide visual prompts as a JSON array, one for each segment.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "visual_prompts",
          strict: true,
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                segmentId: { type: "string" },
                visualPrompt: { type: "string" },
                emotionalTone: { type: "string" },
                visualStyle: { type: "string" },
              },
              required: ["segmentId", "visualPrompt", "emotionalTone", "visualStyle"],
            },
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return JSON.parse(content);
    }

    return null;
  } catch (error) {
    console.error("[Visual Sync] Error generating prompts:", error);
    return null;
  }
}

/**
 * Generate audio file URL (mock implementation)
 * In production, this would call ElevenLabs or similar TTS service
 */
export async function generateAudioFile(
  text: string,
  narrator: NarratorVoice,
  voiceSettings: { pitch: number; speed: number; volume: number }
): Promise<string | null> {
  try {
    // Mock audio generation - in production, call ElevenLabs API
    // For now, return a placeholder URL
    const audioKey = `audiobooks/${narrator.id}/audio-${Date.now()}.mp3`;

    // Create a mock audio file (in production, this would be real audio)
    const mockAudioBuffer = Buffer.from("mock-audio-data");

    const result = await storagePut(audioKey, mockAudioBuffer, "audio/mpeg");

    return result.url;
  } catch (error) {
    console.error("[Audio Generation] Error:", error);
    return null;
  }
}

/**
 * Create a complete audiobook with synchronized visuals
 */
export async function createAudiobookWithVisuals(
  bookId: number,
  bookTitle: string,
  bookGenre: string,
  bookText: string,
  narratorId: string
): Promise<
  {
    audioSegments: AudioSegment[];
    visualSegments: Array<{
      segmentId: string;
      visualPrompt: string;
      emotionalTone: string;
      visualStyle: string;
      imageUrl?: string;
    }>;
  } | null
> {
  try {
    const narrator = AVAILABLE_VOICES.find((v) => v.id === narratorId);
    if (!narrator) {
      throw new Error("Narrator not found");
    }

    // Generate narration script with emotional context
    const audioSegments = await generateNarrationScript(bookText, bookTitle, narrator);
    if (!audioSegments) {
      throw new Error("Failed to generate narration script");
    }

    // Generate synchronized visual prompts
    const visualPrompts = await generateSyncedVisualPrompts(
      audioSegments,
      bookTitle,
      bookGenre
    );
    if (!visualPrompts) {
      throw new Error("Failed to generate visual prompts");
    }

    return {
      audioSegments,
      visualSegments: visualPrompts,
    };
  } catch (error) {
    console.error("[Audiobook Creation] Error:", error);
    return null;
  }
}
