import { generateImage } from "../_core/imageGeneration";
import { storagePut } from "../storage";
import { nanoid } from "nanoid";

export interface GeneratedScene {
  id: string;
  imageUrl: string;
  imageKey: string;
  prompt: string;
  timestamp: number;
  duration: number;
  generatedAt: Date;
}

/**
 * Generate a single visual scene from a prompt
 * This creates AI-generated images for narrative moments
 */
export async function generateVisualScene(
  prompt: string,
  bookTitle: string,
  sceneNumber: number
): Promise<GeneratedScene | null> {
  try {
    // Generate the image using the image generation service
    const imageResult = await generateImage({
      prompt: prompt,
    });

    if (!imageResult?.url) {
      console.error("[Visual Generation] Failed to generate image");
      return null;
    }

    // Upload to S3 for persistent storage
    const imageKey = `visuals/${bookTitle.replace(/\s+/g, "-")}-scene-${sceneNumber}-${nanoid()}.png`;

    // Fetch the generated image and store it
    try {
      const response = await fetch(imageResult.url);
      const buffer = await response.arrayBuffer();

      const { url } = await storagePut(imageKey, Buffer.from(buffer), "image/png");

      return {
        id: nanoid(),
        imageUrl: url,
        imageKey: imageKey,
        prompt: prompt,
        timestamp: 0,
        duration: 8,
        generatedAt: new Date(),
      };
    } catch (storageError) {
      console.error("[Visual Generation] Storage error:", storageError);
      // Return with the original URL if storage fails
      return {
        id: nanoid(),
        imageUrl: imageResult.url,
        imageKey: imageKey,
        prompt: prompt,
        timestamp: 0,
        duration: 8,
        generatedAt: new Date(),
      };
    }
  } catch (error) {
    console.error("[Visual Generation] Error generating scene:", error);
    return null;
  }
}

/**
 * Generate multiple scenes in sequence
 * This creates a series of images for continuous visual storytelling
 */
export async function generateVisualSequence(
  prompts: Array<{ prompt: string; timestamp: number; duration: number }>,
  bookTitle: string
): Promise<GeneratedScene[]> {
  const scenes: GeneratedScene[] = [];

  for (let i = 0; i < prompts.length; i++) {
    const { prompt, timestamp, duration } = prompts[i];

    try {
      const scene = await generateVisualScene(prompt, bookTitle, i + 1);

      if (scene) {
        scene.timestamp = timestamp;
        scene.duration = duration;
        scenes.push(scene);
      }

      // Add a small delay between generations to avoid rate limiting
      if (i < prompts.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    } catch (error) {
      console.error(`[Visual Generation] Error generating scene ${i + 1}:`, error);
      continue;
    }
  }

  return scenes;
}

/**
 * Generate a transition frame between two scenes
 * This creates smooth, seamless visual transitions
 */
export async function generateTransitionFrame(
  fromPrompt: string,
  toPrompt: string,
  transitionType: "fade" | "dissolve" | "morph" | "pan" = "dissolve"
): Promise<string | null> {
  try {
    // Create a blended prompt that combines elements of both scenes
    const blendedPrompt = `Create a smooth ${transitionType} transition between these two scenes:
    
From: ${fromPrompt}

To: ${toPrompt}

The transition should blend the visual elements smoothly, creating a seamless flow from one scene to the next. Use subtle color and lighting changes to guide the viewer's eye.`;

    const imageResult = await generateImage({
      prompt: blendedPrompt,
    });

    return imageResult?.url || null;
  } catch (error) {
    console.error("[Transition Generation] Error:", error);
    return null;
  }
}

/**
 * Pre-generate all scenes for a book chapter
 * This allows for smoother playback with pre-cached visuals
 */
export async function preGenerateChapterVisuals(
  scenePrompts: Array<{ prompt: string; timestamp: number; duration: number }>,
  bookTitle: string,
  chapterNumber: number
): Promise<GeneratedScene[]> {
  console.log(
    `[Visual Generation] Pre-generating ${scenePrompts.length} scenes for ${bookTitle} Chapter ${chapterNumber}`
  );

  const scenes = await generateVisualSequence(scenePrompts, bookTitle);

  console.log(
    `[Visual Generation] Successfully pre-generated ${scenes.length} scenes for ${bookTitle} Chapter ${chapterNumber}`
  );

  return scenes;
}

/**
 * Generate a scene on-demand during playback
 * This allows for real-time generation as the user listens
 */
export async function generateSceneOnDemand(
  prompt: string,
  bookTitle: string,
  timestamp: number
): Promise<GeneratedScene | null> {
  try {
    const scene = await generateVisualScene(prompt, bookTitle, Math.floor(timestamp));

    if (scene) {
      scene.timestamp = timestamp;
    }

    return scene;
  } catch (error) {
    console.error("[On-Demand Generation] Error:", error);
    return null;
  }
}
