import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";
import { nanoid } from "nanoid";

export interface AudioGenerationOptions {
  text: string;
  bookTitle: string;
  chapterNumber?: number;
  narratorVoice?: string;
  emotionalContext?: string;
}

/**
 * Generate an interactive storytelling prompt that adds emotional depth
 * This prompt guides the AI to read with appropriate emotion and pacing
 */
function generateStorytellingPrompt(
  text: string,
  bookTitle: string,
  emotionalContext?: string
): string {
  return `You are an expressive audiobook narrator. Your task is to create a compelling audio narration that makes listeners feel deeply connected to the literature.

Book: "${bookTitle}"
${emotionalContext ? `Emotional Context: ${emotionalContext}` : ""}

Text to narrate:
"${text.substring(0, 500)}..."

Guidelines for your narration:
1. Use varied pacing - slow down for emotional moments, speed up for action
2. Adjust tone to match the emotional context of the passage
3. Use subtle voice modulation to create character distinction
4. Emphasize key phrases that carry emotional weight
5. Create natural pauses for dramatic effect
6. Make the listener feel the author's intent

Provide a detailed narration script with:
- [PAUSE: duration] for dramatic pauses
- *EMOTIONAL_TONE: description* for tone changes
- *VOICE_MODULATION: description* for voice changes
- Actual narration text

Make it feel like a professional audiobook production that creates an almost unreal connection with the literature.`;
}

/**
 * Generate AI-guided narration script for expressive reading
 */
export async function generateNarrationScript(
  options: AudioGenerationOptions
): Promise<string | null> {
  try {
    const prompt = generateStorytellingPrompt(
      options.text,
      options.bookTitle,
      options.emotionalContext
    );

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert audiobook narrator and director. Create detailed narration scripts that guide expressive reading.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content;
    }

    return null;
  } catch (error) {
    console.error("[Narration Script] Error generating script:", error);
    return null;
  }
}

/**
 * Generate audio file from text using TTS
 * This would integrate with a TTS service (e.g., ElevenLabs, Google Cloud TTS, etc.)
 * For now, we'll create a placeholder that demonstrates the flow
 */
export async function generateAudioFromText(
  options: AudioGenerationOptions
): Promise<{ audioUrl: string; audioKey: string; durationSeconds: number } | null> {
  try {
    // First, generate the narration script with emotional context
    const narrationScript = await generateNarrationScript(options);

    if (!narrationScript) {
      console.error("[Audio Generation] Failed to generate narration script");
      return null;
    }

    // In a real implementation, you would:
    // 1. Send the text to a TTS API (ElevenLabs, Google Cloud TTS, etc.)
    // 2. Receive audio buffer/stream
    // 3. Upload to S3 using storagePut()
    // 4. Return the S3 URL and metadata

    // For now, create a mock response that demonstrates the structure
    const audioKey = `audio/${options.bookTitle.replace(/\s+/g, "-")}-${options.chapterNumber || "full"}-${nanoid()}.mp3`;

    // Mock: In production, this would be actual audio data
    const mockAudioBuffer = Buffer.from("mock audio data");

    const { url } = await storagePut(audioKey, mockAudioBuffer, "audio/mpeg");

    // Estimate duration based on text length (rough estimate: 150 words per minute)
    const wordCount = options.text.split(/\s+/).length;
    const estimatedDurationSeconds = Math.ceil((wordCount / 150) * 60);

    return {
      audioUrl: url,
      audioKey: audioKey,
      durationSeconds: estimatedDurationSeconds,
    };
  } catch (error) {
    console.error("[Audio Generation] Error:", error);
    return null;
  }
}

/**
 * Generate interactive AI context for emotional connection
 * This creates a unique emotional angle for each book/chapter
 */
export async function generateEmotionalContext(
  bookTitle: string,
  bookDescription: string,
  excerpt: string
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a literary analyst. Provide a brief emotional context that helps narrators understand the emotional tone of a passage.",
        },
        {
          role: "user",
          content: `Book: "${bookTitle}"
Description: "${bookDescription}"
Excerpt: "${excerpt.substring(0, 300)}..."

Provide a 1-2 sentence emotional context that captures the mood and helps a narrator understand how to read this with feeling.`,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content;
    }

    return null;
  } catch (error) {
    console.error("[Emotional Context] Error:", error);
    return null;
  }
}
