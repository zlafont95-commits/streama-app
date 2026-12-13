import { invokeLLM } from "../_core/llm";

export interface SceneDescription {
  timestamp: number; // Approximate position in audio (seconds)
  duration: number; // How long this scene should display (seconds)
  prompt: string; // Image generation prompt
  narrative: string; // Text excerpt this scene represents
  emotionalTone: string; // Emotional context for the scene
  visualStyle: string; // Artistic style guidance
}

const SCENE_CACHE_TTL_MS = 10 * 60 * 1000;
const sceneCache = new Map<string, { expiresAt: number; value: SceneDescription[] }>();
const inFlightScenes = new Map<string, Promise<SceneDescription[]>>();

export function clearSceneCache() {
  sceneCache.clear();
  inFlightScenes.clear();
}

/**
 * Extract key narrative moments from text and generate visual prompts
 * This identifies scenes that should be visualized during audio playback
 */
export async function extractScenes(
  text: string,
  bookTitle: string,
  chapterNumber?: number
): Promise<SceneDescription[]> {
  const excerpt = text.substring(0, 2000);
  const cacheKey = `${bookTitle.trim().toLowerCase()}:${chapterNumber || 0}:${excerpt}`;
  const cached = sceneCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  if (cached) sceneCache.delete(cacheKey);
  const pending = inFlightScenes.get(cacheKey);
  if (pending) return pending;

  const request = extractScenesUncached(excerpt, bookTitle, chapterNumber)
    .then((value) => {
      sceneCache.set(cacheKey, { value, expiresAt: Date.now() + SCENE_CACHE_TTL_MS });
      return value;
    })
    .finally(() => inFlightScenes.delete(cacheKey));
  inFlightScenes.set(cacheKey, request);
  return request;
}

async function extractScenesUncached(
  text: string,
  bookTitle: string,
  chapterNumber?: number,
): Promise<SceneDescription[]> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a visual storytelling expert. Your task is to identify key narrative moments in literature and create detailed visual prompts for AI image generation.

For each scene, provide:
1. A timestamp (approximate position in the text as a percentage)
2. Duration (how long to display the scene)
3. A detailed visual prompt for image generation
4. The narrative excerpt
5. Emotional tone
6. Visual style (e.g., "cinematic", "illustrated", "impressionistic")

Format your response as a JSON array of scenes.`,
        },
        {
          role: "user",
          content: `Book: "${bookTitle}"
${chapterNumber ? `Chapter: ${chapterNumber}` : ""}

Text excerpt:
"${text}"

Identify 5-8 key visual scenes from this text. For each scene, create a detailed prompt that an AI image generator can use to create vivid, immersive visuals that match the narrative.

Return a JSON array with this structure:
[
  {
    "timestamp": 0,
    "duration": 8,
    "prompt": "detailed visual description...",
    "narrative": "text excerpt...",
    "emotionalTone": "emotion description...",
    "visualStyle": "style name..."
  }
]

Make the prompts cinematic and immersive, focusing on:
- Lighting and atmosphere
- Color palette
- Character expressions and body language
- Environmental details
- Movement and action
- Emotional impact`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "scene_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              scenes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    timestamp: { type: "number" },
                    duration: { type: "number" },
                    prompt: { type: "string" },
                    narrative: { type: "string" },
                    emotionalTone: { type: "string" },
                    visualStyle: { type: "string" },
                  },
                  required: ["timestamp", "duration", "prompt", "narrative", "emotionalTone", "visualStyle"],
                  additionalProperties: false,
                },
              },
            },
            required: ["scenes"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return parsed.scenes || [];
    }

    return [];
  } catch (error) {
    console.error("[Scene Extraction] Error:", error);
    return [];
  }
}

/**
 * Generate a visual prompt for a specific moment in the narrative
 * This creates detailed, cinematic prompts for AI image generation
 */
export async function generateVisualPrompt(
  narrative: string,
  emotionalContext: string,
  previousScene?: string
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a master of visual storytelling and cinematic composition. Create detailed, evocative visual prompts for AI image generation that capture the essence of literary narratives.

Your prompts should:
1. Be specific and vivid with sensory details
2. Include lighting, color, atmosphere, and mood
3. Describe character expressions and body language
4. Suggest movement and dynamic composition
5. Create a cinematic, immersive experience
6. Flow naturally from the previous scene (if provided)
7. Be optimized for AI image generation models`,
        },
        {
          role: "user",
          content: `Create a detailed visual prompt for this narrative moment:

Narrative: "${narrative}"
Emotional Context: "${emotionalContext}"
${previousScene ? `Previous Scene: "${previousScene}"` : ""}

Generate a single, detailed visual prompt that an AI image generator can use to create a stunning, immersive image. The prompt should be cinematic, evocative, and capture the emotional essence of the moment.`,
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
 * Create a smooth transition prompt between two scenes
 * This helps generate intermediate frames for seamless transitions
 */
export async function generateTransitionPrompt(
  fromScene: string,
  toScene: string,
  transitionType: "fade" | "dissolve" | "morph" | "pan" = "dissolve"
): Promise<string | null> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are a visual effects expert. Create prompts for smooth, seamless transitions between scenes in animated storytelling.`,
        },
        {
          role: "user",
          content: `Create a transition prompt for a ${transitionType} transition between these two scenes:

From: "${fromScene}"
To: "${toScene}"

Generate a prompt that describes the visual transition in a way that creates smooth, seamless movement from one scene to the next. The transition should feel natural and cinematic.`,
        },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (typeof content === "string") {
      return content;
    }

    return null;
  } catch (error) {
    console.error("[Transition Prompt Generation] Error:", error);
    return null;
  }
}
