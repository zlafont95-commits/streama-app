import { invokeLLM } from "../_core/llm";
import { transcribeAudio } from "../_core/voiceTranscription";

export interface VoiceAnalysisResult {
  transcription: string;
  primaryEmotion: string;
  emotionScores: Record<string, number>;
  tone: string;
  pace: string;
  intensity: number;
  confidence: number;
}

/**
 * Analyze voice audio to detect emotion, tone, and other characteristics
 * This uses speech-to-text and AI analysis to understand the emotional context
 */
export async function analyzeVoiceEmotion(audioUrl: string): Promise<VoiceAnalysisResult | null> {
  try {
    // First, transcribe the audio to text
    const transcriptionResult = await transcribeAudio({
      audioUrl: audioUrl,
      language: "en",
    });

    // Check if it's an error response
    if (!transcriptionResult || "error" in transcriptionResult) {
      console.error("[Voice Analysis] Failed to transcribe audio");
      return null;
    }

    const transcription = transcriptionResult.text;

    // Now analyze the emotional content using LLM
    if (!transcription) {
      console.error("[Voice Analysis] Empty transcription");
      return null;
    }

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an expert in emotional analysis and voice tone detection. Analyze the given text and provide detailed emotional and tonal analysis.

Return a JSON object with:
- primaryEmotion: The dominant emotion (joy, sadness, anger, fear, surprise, disgust, neutral, etc.)
- emotionScores: Object with scores (0-100) for each emotion
- tone: The overall tone (energetic, calm, dramatic, melancholic, excited, serious, playful, etc.)
- pace: Speech pace (fast, moderate, slow)
- intensity: Overall intensity level (0-100)
- confidence: Confidence in the analysis (0-100)`,
        },
        {
          role: "user",
          content: `Analyze this transcribed speech for emotional content and tone:

"${transcription}"

Provide the analysis in JSON format.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "voice_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              primaryEmotion: { type: "string" },
              emotionScores: {
                type: "object",
                additionalProperties: { type: "number" },
              },
              tone: { type: "string" },
              pace: { type: "string" },
              intensity: { type: "number" },
              confidence: { type: "number" },
            },
            required: ["primaryEmotion", "emotionScores", "tone", "pace", "intensity", "confidence"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      try {
        const parsed = JSON.parse(content);

        return {
          transcription: transcription,
          primaryEmotion: parsed.primaryEmotion || "neutral",
          emotionScores: parsed.emotionScores || {},
          tone: parsed.tone || "neutral",
          pace: parsed.pace || "moderate",
          intensity: parsed.intensity || 50,
          confidence: parsed.confidence || 50,
        };
      } catch (parseError) {
        console.error("[Voice Analysis] Failed to parse emotion analysis:", parseError);
        return null;
      }
    }

    return null;
  } catch (error) {
    console.error("[Voice Analysis] Error:", error);
    return null;
  }
}

/**
 * Generate a visual prompt based on voice transcription and emotional analysis
 * This creates a detailed prompt that incorporates both the user's words and emotions
 */
export async function generateVisualPromptFromVoice(
  transcription: string,
  emotionalAnalysis: VoiceAnalysisResult,
  visualStyle: string = "cinematic"
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a creative visual prompt generator. Create a detailed, vivid visual prompt for AI image generation based on user input and emotional context.

The prompt should:
1. Incorporate the user's spoken idea
2. Enhance it with the detected emotional tone
3. Match the requested visual style
4. Be cinematic and immersive
5. Include specific visual details, lighting, colors, and atmosphere
6. Be optimized for AI image generation models`,
        },
        {
          role: "user",
          content: `Create a visual prompt for this user input:

User's words: "${transcription}"

Emotional context:
- Primary emotion: ${emotionalAnalysis.primaryEmotion}
- Tone: ${emotionalAnalysis.tone}
- Intensity: ${emotionalAnalysis.intensity}/100
- Pace: ${emotionalAnalysis.pace}

Visual style: ${visualStyle}

Generate a single, detailed visual prompt that captures both the user's idea and the emotional essence of their voice.`,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content;
    }

    return null;
  } catch (error) {
    console.error("[Visual Prompt Generation] Error:", error);
    return null;
  }
}

/**
 * Enhance a user's creative idea with emotional context
 * This adds emotional depth to their visual creation
 */
export async function enhanceCreativeIdea(
  userInput: string,
  emotionalAnalysis: VoiceAnalysisResult
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a creative director. Take a user's creative idea and enhance it with emotional depth based on their voice analysis.`,
        },
        {
          role: "user",
          content: `Enhance this creative idea with emotional context:

Original idea: "${userInput}"

Detected emotions and tone:
- Primary emotion: ${emotionalAnalysis.primaryEmotion}
- Tone: ${emotionalAnalysis.tone}
- Intensity: ${emotionalAnalysis.intensity}/100

Create an enhanced version that incorporates the emotional elements while maintaining the user's original vision.`,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content;
    }

    return null;
  } catch (error) {
    console.error("[Idea Enhancement] Error:", error);
    return null;
  }
}

/**
 * Get emotional intensity recommendations for visual generation
 * This helps customize the visual output based on emotional intensity
 */
export async function getEmotionalVisualRecommendations(
  emotionalAnalysis: VoiceAnalysisResult
): Promise<{
  colorPalette: string;
  lightingStyle: string;
  composition: string;
  effects: string[];
} | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a visual artist and color theorist. Based on emotional analysis, recommend visual elements that enhance the emotional impact.`,
        },
        {
          role: "user",
          content: `Recommend visual elements for this emotional state:

- Primary emotion: ${emotionalAnalysis.primaryEmotion}
- Tone: ${emotionalAnalysis.tone}
- Intensity: ${emotionalAnalysis.intensity}/100

Provide recommendations for:
1. Color palette (specific colors and their arrangement)
2. Lighting style (e.g., dramatic, soft, neon, natural)
3. Composition (e.g., symmetrical, chaotic, centered, dynamic)
4. Visual effects (e.g., particles, glows, distortions, etc.)

Return as JSON.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "visual_recommendations",
          strict: true,
          schema: {
            type: "object",
            properties: {
              colorPalette: { type: "string" },
              lightingStyle: { type: "string" },
              composition: { type: "string" },
              effects: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["colorPalette", "lightingStyle", "composition", "effects"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return {
        colorPalette: parsed.colorPalette || "",
        lightingStyle: parsed.lightingStyle || "",
        composition: parsed.composition || "",
        effects: Array.isArray(parsed.effects) ? parsed.effects : [],
      };
    }

    return null;
  } catch (error) {
    console.error("[Visual Recommendations] Error:", error);
    return null;
  }
}
