import axios from "axios";
import { storagePut } from "../storage";
import { ENV } from "../_core/env";

const ELEVENLABS_API_URL = "https://api.elevenlabs.io/v1";

export interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  category: string;
  labels?: Record<string, string>;
  description?: string;
  preview_url?: string;
  available_for_tiers?: string[];
  settings?: {
    stability: number;
    similarity_boost: number;
  };
}

export interface TextToSpeechOptions {
  text: string;
  voiceId: string;
  stability?: number; // 0-1, default 0.5
  similarityBoost?: number; // 0-1, default 0.75
  modelId?: string; // default "eleven_monolingual_v1"
  languageCode?: string;
}

export interface AudioGenerationResult {
  audioUrl: string;
  audioKey: string;
  duration?: number;
  characterCount: number;
}

/**
 * Validate ElevenLabs API key by making a test request
 */
export async function validateElevenLabsKey(): Promise<boolean> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return false;
    }

    const response = await axios.get(`${ELEVENLABS_API_URL}/voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
      timeout: 5000,
    });

    return response.status === 200;
  } catch (error) {
    console.error("[ElevenLabs] API key validation failed:", error);
    return false;
  }
}

/**
 * Get all available voices from ElevenLabs
 */
export async function getAvailableVoices(): Promise<ElevenLabsVoice[] | null> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return null;
    }

    const response = await axios.get(`${ELEVENLABS_API_URL}/voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
    });

    return response.data.voices || [];
  } catch (error) {
    console.error("[ElevenLabs] Failed to fetch voices:", error);
    return null;
  }
}

/**
 * Get a specific voice by ID
 */
export async function getVoiceById(voiceId: string): Promise<ElevenLabsVoice | null> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return null;
    }

    const response = await axios.get(`${ELEVENLABS_API_URL}/voices/${voiceId}`, {
      headers: {
        "xi-api-key": apiKey,
      },
    });

    return response.data;
  } catch (error) {
    console.error("[ElevenLabs] Failed to fetch voice:", error);
    return null;
  }
}

/**
 * Generate speech from text using ElevenLabs
 */
export async function generateSpeech(options: TextToSpeechOptions): Promise<Buffer | null> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return null;
    }

    const {
      text,
      voiceId,
      stability = 0.5,
      similarityBoost = 0.75,
      modelId,
      languageCode,
    } = options;

    if (!text || text.trim().length === 0) {
      throw new Error("Text cannot be empty");
    }

    if (text.length > 5000) {
      console.warn("[ElevenLabs] Text exceeds 5000 characters, truncating");
    }

    const response = await axios.post(
      `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
      {
        text: text.substring(0, 5000),
        model_id: modelId || getModelForLanguage(languageCode),
        ...(languageCode ? { language_code: languageCode } : {}),
        voice_settings: {
          stability,
          similarity_boost: similarityBoost,
        },
      },
      {
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        responseType: "arraybuffer",
        timeout: 30000,
      }
    );

    return Buffer.from(response.data);
  } catch (error) {
    console.error("[ElevenLabs] Speech generation failed:", error);
    return null;
  }
}

/**
 * Generate speech and upload to S3
 */
export async function generateAndStoreSpeech(
  options: TextToSpeechOptions,
  bookId: number,
  segmentId: string
): Promise<AudioGenerationResult | null> {
  try {
    // Generate audio
    const audioBuffer = await generateSpeech(options);
    if (!audioBuffer) {
      throw new Error("Failed to generate speech");
    }

    // Upload to S3
    const audioKey = `audiobooks/${bookId}/${segmentId}-${Date.now()}.mp3`;
    const result = await storagePut(audioKey, audioBuffer, "audio/mpeg");

    return {
      audioUrl: result.url,
      audioKey: result.key,
      characterCount: options.text.length,
    };
  } catch (error) {
    console.error("[Audio Storage] Error:", error);
    return null;
  }
}

/**
 * Generate speech for multiple segments with streaming
 */
export async function generateAudioSegments(
  segments: Array<{
    id: string;
    text: string;
    emotionalContext: string;
    /** Optional voice override for character dialogue or narrator changes. */
    voiceId?: string;
    character?: string;
    languageCode?: string;
  }>,
  voiceId: string,
  bookId: number,
  onProgress?: (completed: number, total: number) => void
): Promise<
  Array<{
    segmentId: string;
    audioUrl: string;
    audioKey: string;
    characterCount: number;
  }> | null
> {
  try {
    const results = [];

    for (let i = 0; i < segments.length; i++) {
      const segment = segments[i];

      // Adjust voice settings based on emotional context
      const voiceSettings = getVoiceSettingsForEmotion(segment.emotionalContext);

      const result = await generateAndStoreSpeech(
        {
          text: segment.text,
          voiceId: segment.voiceId || voiceId,
          stability: voiceSettings.stability,
          similarityBoost: voiceSettings.similarityBoost,
          languageCode: segment.languageCode,
        },
        bookId,
        segment.id
      );

      if (result) {
        results.push({
          segmentId: segment.id,
          audioUrl: result.audioUrl,
          audioKey: result.audioKey,
          characterCount: result.characterCount,
          ...(segment.character ? { character: segment.character } : {}),
          voiceId: segment.voiceId || voiceId,
        });
      }

      onProgress?.(i + 1, segments.length);
    }

    return results.length > 0 ? results : null;
  } catch (error) {
    console.error("[Audio Segments] Error:", error);
    return null;
  }
}

/**
 * Get voice settings based on emotional context
 */
export function getVoiceSettingsForEmotion(emotion: string): {
  stability: number;
  similarityBoost: number;
} {
  const emotionMap: Record<string, { stability: number; similarityBoost: number }> = {
    joy: { stability: 0.3, similarityBoost: 0.85 }, // More expressive
    sadness: { stability: 0.6, similarityBoost: 0.8 }, // Steady, warm
    anger: { stability: 0.4, similarityBoost: 0.9 }, // Energetic
    fear: { stability: 0.5, similarityBoost: 0.75 }, // Tense
    excitement: { stability: 0.2, similarityBoost: 0.9 }, // Very expressive
    calm: { stability: 0.8, similarityBoost: 0.7 }, // Stable, neutral
    neutral: { stability: 0.5, similarityBoost: 0.75 }, // Default
  };

  return emotionMap[emotion.toLowerCase()] || emotionMap.neutral;
}

export function getModelForLanguage(languageCode?: string) {
  return languageCode && languageCode.toLowerCase() !== "en"
    ? "eleven_multilingual_v2"
    : "eleven_monolingual_v1";
}

/**
 * Get usage statistics for the API key
 */
export async function getUsageStats(): Promise<{
  characterCount: number;
  characterLimit: number;
  nextResetDate: string;
} | null> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return null;
    }

    const response = await axios.get(`${ELEVENLABS_API_URL}/user/subscription`, {
      headers: {
        "xi-api-key": apiKey,
      },
    });

    return {
      characterCount: response.data.character_count || 0,
      characterLimit: response.data.character_limit || 0,
      nextResetDate: response.data.next_character_count_reset_unix || "",
    };
  } catch (error) {
    console.error("[ElevenLabs] Failed to fetch usage stats:", error);
    return null;
  }
}

/**
 * Clone a voice (premium feature)
 */
export async function cloneVoice(
  name: string,
  audioFiles: Buffer[],
  description?: string
): Promise<{ voiceId: string; name: string } | null> {
  try {
    const apiKey = ENV.elevenLabsApiKey;
    if (!apiKey) {
      console.warn("[ElevenLabs] API key not configured");
      return null;
    }

    // Note: Voice cloning requires multipart form data
    // This is a placeholder for future implementation
    console.warn("[ElevenLabs] Voice cloning not yet implemented");
    return null;
  } catch (error) {
    console.error("[ElevenLabs] Voice cloning failed:", error);
    return null;
  }
}
