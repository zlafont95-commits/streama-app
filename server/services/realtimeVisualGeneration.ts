import { generateImage } from "../_core/imageGeneration";
import { invokeLLM } from "../_core/llm";
import { storagePut } from "../storage";
import * as db from "../db";
import { getOrCreateCached, mapWithConcurrency, TtlLruCache, visualCacheKey } from "./visualGenerationCache";

const PROMPT_CACHE_TTL_MS = 30 * 60 * 1000;
const FRAME_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const PROMPT_CACHE = new TtlLruCache<VisualPrompt>(512, PROMPT_CACHE_TTL_MS);
const FRAME_CACHE = new TtlLruCache<VisualAsset>(1024, FRAME_CACHE_TTL_MS);
const promptInFlight = new Map<string, Promise<VisualPrompt | undefined>>();
const frameInFlight = new Map<string, Promise<VisualAsset | undefined>>();
const MAX_PREFETCH_CONCURRENCY = 2;
const MAX_PREFETCH_QUEUE = 48;
const prefetchQueue: Array<{ key: string; task: () => Promise<void> }> = [];
const queuedPrefetchKeys = new Set<string>();
let activePrefetches = 0;

type VisualPrompt = {
  segmentId: string;
  prompt: string;
  emotionalContext: string;
  intensity: number;
};

type VisualAsset = { imageUrl: string; imageKey: string };

export function clearVisualGenerationCaches() {
  PROMPT_CACHE.clear();
  FRAME_CACHE.clear();
  promptInFlight.clear();
  frameInFlight.clear();
  prefetchQueue.length = 0;
  queuedPrefetchKeys.clear();
}

type VisualAssetConfig = { bookId?: number; userId?: number; bookTitle?: string; bookAuthor?: string; visualStyle: string; colorPalette?: string[]; cacheKind?: "frame" | "stream-frame" };

function getFrameCacheKey(prompt: VisualPrompt, config: VisualAssetConfig, kind: "frame" | "stream-frame") {
  const enhancedPrompt = enhanceVisualPrompt(prompt.prompt, config.visualStyle, config.colorPalette, prompt.intensity);
  return { enhancedPrompt, cacheKey: visualCacheKey({ kind, bookId: config.bookId, bookTitle: config.bookTitle, bookAuthor: config.bookAuthor || "", enhancedPrompt }) };
}

async function generateAndCacheVisualAsset(
  prompt: string,
  cacheKey: string,
  storagePrefix: string,
  context: { userId?: number; bookId?: number; source: "foreground" | "prefetch"; queueWaitMs?: number },
) {
  const startedAt = Date.now();
  const cached = FRAME_CACHE.get(cacheKey);
  if (cached) {
    void db.recordVisualPrefetchMetric({
      userId: context.userId,
      bookId: context.bookId,
      eventType: "cache_hit",
      source: context.source,
      cacheKey,
      durationMs: Date.now() - startedAt,
      queueWaitMs: context.queueWaitMs || 0,
    });
    return cached;
  }

  const wasInFlight = frameInFlight.has(cacheKey);
  try {
    const asset = await getOrCreateCached(FRAME_CACHE, frameInFlight, cacheKey, async () => {
      const imageResult = await generateImage({ prompt });
      if (!imageResult?.url) return undefined;
      const storageResult = await storagePut(`${storagePrefix}/${cacheKey}.png`, imageResult.url, "image/png");
      return { imageUrl: storageResult.url, imageKey: storageResult.key };
    });
    void db.recordVisualPrefetchMetric({
      userId: context.userId,
      bookId: context.bookId,
      eventType: asset ? (wasInFlight ? "cache_hit" : "cache_miss") : "generation_error",
      source: context.source,
      cacheKey,
      durationMs: Date.now() - startedAt,
      queueWaitMs: context.queueWaitMs || 0,
    });
    return asset;
  } catch (error) {
    void db.recordVisualPrefetchMetric({
      userId: context.userId,
      bookId: context.bookId,
      eventType: "generation_error",
      source: context.source,
      cacheKey,
      durationMs: Date.now() - startedAt,
      queueWaitMs: context.queueWaitMs || 0,
    });
    throw error;
  }
}

async function pumpPrefetchQueue() {
  while (activePrefetches < MAX_PREFETCH_CONCURRENCY && prefetchQueue.length > 0) {
    const item = prefetchQueue.shift();
    if (!item) return;
    activePrefetches += 1;
    void item.task()
      .catch((error) => console.warn("[Visual Prefetch] Scene failed:", error))
      .finally(() => {
        activePrefetches -= 1;
        queuedPrefetchKeys.delete(item.key);
        void pumpPrefetchQueue();
      });
  }
}

/** Queue upcoming scenes without making the current playback request wait for them. */
export function prefetchUpcomingVisualFrames(
  prompts: VisualPrompt[],
  config: VisualAssetConfig,
  startIndex = 0,
) {
  let queued = 0;
  for (let index = startIndex; index < prompts.length && prefetchQueue.length < MAX_PREFETCH_QUEUE; index += 1) {
    const prompt = prompts[index];
    const { enhancedPrompt, cacheKey } = getFrameCacheKey(prompt, config, config.cacheKind || (config.bookId === undefined ? "stream-frame" : "frame"));
    if (FRAME_CACHE.get(cacheKey) || frameInFlight.has(cacheKey) || queuedPrefetchKeys.has(cacheKey)) continue;
    queuedPrefetchKeys.add(cacheKey);
    const enqueuedAt = Date.now();
    prefetchQueue.push({
      key: cacheKey,
      task: async () => {
        await generateAndCacheVisualAsset(
          enhancedPrompt,
          cacheKey,
          config.cacheKind === "stream-frame" || config.bookId === undefined ? "visuals/stream" : `visuals/${config.bookId}`,
          { userId: config.userId, bookId: config.bookId, source: "prefetch", queueWaitMs: Date.now() - enqueuedAt },
        );
      },
    });
    queued += 1;
  }
  void pumpPrefetchQueue();
  return { queued, active: activePrefetches, pending: prefetchQueue.length };
}

export interface VisualFrame {
  id: string;
  timestamp: number; // milliseconds from start
  duration: number; // milliseconds
  imageUrl: string;
  imageKey: string;
  prompt: string;
  emotionalContext: string;
  transitionType: "fade" | "slide" | "dissolve" | "morph";
  intensity: number; // 0-1, how intense/vivid the visual should be
}

export interface AudioSegment {
  id: string;
  text: string;
  startTime: number;
  endTime: number;
  emotionalContext: string;
}

export interface RealtimeVisualConfig {
  audioSegments: AudioSegment[];
  bookId?: number;
  userId?: number;
  bookTitle: string;
  bookAuthor?: string;
  visualStyle: "cinematic" | "illustrated" | "abstract" | "impressionistic" | "photorealistic";
  colorPalette?: string[];
  intensity?: number; // 0-1
  transitionSpeed?: number; // 0-1
  cacheKind?: "frame" | "stream-frame";
}

/**
 * Generate visual prompts from audio segments in real-time
 */
export async function generateVisualPromptsRealtime(
  segments: AudioSegment[],
  config: {
    visualStyle: string;
    bookTitle: string;
    bookAuthor?: string;
  }
): Promise<
  Array<{
    segmentId: string;
    prompt: string;
    emotionalContext: string;
    intensity: number;
  }> | null
> {
  try {
    const prompts = await mapWithConcurrency(segments, 4, async (segment) => {
      const key = visualCacheKey({
        kind: "prompt",
        bookTitle: config.bookTitle,
        bookAuthor: config.bookAuthor || "",
        visualStyle: config.visualStyle,
        segmentText: segment.text,
        emotionalContext: segment.emotionalContext,
      });
      const cachedPrompt = await getOrCreateCached(PROMPT_CACHE, promptInFlight, key, async () => {
        try {
          const systemPrompt = `You are an expert visual storyteller AI. Generate a vivid, story-faithful action prompt for a scene from "${config.bookTitle}"${
            config.bookAuthor ? ` by ${config.bookAuthor}` : ""
          }. The visual style should be ${config.visualStyle}. Show the concrete people or creatures, setting, objects, conflict, and physical action that actually occur in the passage. Preserve plot-specific details and do not replace them with generic mood words, symbolic abstractions, or an unrelated beautiful landscape.`;
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Create a production-ready action-scene prompt for this passage:\n\n"${segment.text}"\n\nEmotional context: ${segment.emotionalContext}\n\nDescribe what the viewer should visibly see happening, including the main subject, action, location, time, and decisive story beat. If the passage is introspective, depict the specific person, place, and meaningful object involved rather than inventing an abstract montage. Respond with ONLY the visual prompt, no explanation.` },
            ],
          });
          const content = response.choices[0]?.message.content;
          const promptText = typeof content === "string" ? content.trim() : "";
          return promptText ? {
            segmentId: segment.id,
            prompt: promptText,
            emotionalContext: segment.emotionalContext,
            intensity: getIntensityFromEmotion(segment.emotionalContext),
          } : undefined;
        } catch (error) {
          console.error("[Visual Prompt] Segment failed:", error);
          return undefined;
        }
      });
      return cachedPrompt ? { ...cachedPrompt, segmentId: segment.id } : undefined;
    });

    const resolved = prompts.filter((prompt): prompt is VisualPrompt => Boolean(prompt));
    return resolved.length > 0 ? resolved : null;
  } catch (error) {
    console.error("[Visual Prompts] Error:", error);
    return null;
  }
}

/**
 * Generate images for visual prompts in real-time
 */
export async function generateVisualFramesRealtime(
  prompts: Array<{
    segmentId: string;
    prompt: string;
    emotionalContext: string;
    intensity: number;
  }>,
  config: {
    visualStyle: string;
    colorPalette?: string[];
    bookId: number;
  },
  onProgress?: (completed: number, total: number) => void
): Promise<VisualFrame[] | null> {
  try {
    const generated = await mapWithConcurrency(prompts, 3, async (prompt, index) => {
      const { enhancedPrompt, cacheKey } = getFrameCacheKey(prompt, config, "frame");
      const asset = await generateAndCacheVisualAsset(enhancedPrompt, cacheKey, `visuals/${config.bookId}`, {
        userId: undefined,
        bookId: config.bookId,
        source: "foreground",
      });

      onProgress?.(index + 1, prompts.length);
      if (!asset) return undefined;
      return {
        id: `frame-${index}`,
        timestamp: index * 3000,
        duration: 3000,
        imageUrl: asset.imageUrl,
        imageKey: asset.imageKey,
        prompt: prompt.prompt,
        emotionalContext: prompt.emotionalContext,
        transitionType: getTransitionType(prompt.emotionalContext),
        intensity: prompt.intensity,
      } satisfies VisualFrame;
    });

    const frames = generated.filter((frame): frame is VisualFrame => Boolean(frame));
    return frames.length > 0 ? frames : null;
  } catch (error) {
    console.error("[Visual Frames] Error:", error);
    return null;
  }
}

/**
 * Stream visual generation - generates visuals as audio plays
 */
export async function streamVisualGeneration(
  config: RealtimeVisualConfig,
  onFrameGenerated?: (frame: VisualFrame) => void,
  onProgress?: (completed: number, total: number) => void
): Promise<VisualFrame[] | null> {
  try {
    const frames: VisualFrame[] = [];

    // Generate visual prompts
    const prompts = await generateVisualPromptsRealtime(config.audioSegments, {
      visualStyle: config.visualStyle,
      bookTitle: config.bookTitle,
      bookAuthor: config.bookAuthor,
    });

    if (!prompts) {
      throw new Error("Failed to generate visual prompts");
    }

    const durations = prompts.map((_, index) => calculateDuration(config.audioSegments[index] || { text: "", emotionalContext: "neutral" } as AudioSegment));
    const timestamps = durations.reduce<number[]>((values, duration, index) => {
      values.push((values[index - 1] || 0) + (index === 0 ? 0 : durations[index - 1]));
      return values;
    }, []);

    const generated = await mapWithConcurrency(prompts, 3, async (prompt, index) => {
      const { enhancedPrompt, cacheKey } = getFrameCacheKey(prompt, config, "stream-frame");
      const asset = await generateAndCacheVisualAsset(enhancedPrompt, cacheKey, "visuals/stream", {
        userId: config.userId,
        bookId: config.bookId,
        source: "foreground",
      });

      onProgress?.(index + 1, prompts.length);
      if (!asset) return undefined;
      const frame: VisualFrame = {
        id: `frame-${index}`,
        timestamp: timestamps[index] || 0,
        duration: durations[index] || 3000,
        imageUrl: asset.imageUrl,
        imageKey: asset.imageKey,
        prompt: prompt.prompt,
        emotionalContext: prompt.emotionalContext,
        transitionType: getTransitionType(prompt.emotionalContext, index, prompts.length),
        intensity: prompt.intensity,
      };
      onFrameGenerated?.(frame);
      prefetchUpcomingVisualFrames(prompts, { ...config, cacheKind: "stream-frame" }, index + 1);
      return frame;
    });

    frames.push(...generated.filter((frame): frame is VisualFrame => Boolean(frame)));
    frames.sort((a, b) => a.timestamp - b.timestamp);
    return frames.length > 0 ? frames : null;
  } catch (error) {
    console.error("[Stream Visual] Error:", error);
    return null;
  }
}

/**
 * Enhance visual prompt with style, colors, and intensity
 */
function enhanceVisualPrompt(
  basePrompt: string,
  style: string,
  colorPalette?: string[],
  intensity: number = 0.5
): string {
  let enhanced = basePrompt;

  // Add style information
  const styleDescriptions: Record<string, string> = {
    cinematic: "cinematic, professional lighting, depth of field, 4K quality",
    illustrated: "illustrated art style, hand-drawn, artistic, watercolor",
    abstract: "abstract art, surreal, dreamlike, flowing forms",
    impressionistic: "impressionistic painting, soft focus, emotional brushstrokes",
    photorealistic: "photorealistic, ultra-detailed, professional photography",
  };

  enhanced += `. ${styleDescriptions[style] || styleDescriptions.cinematic}`;

  // Add color palette
  if (colorPalette && colorPalette.length > 0) {
    enhanced += `. Color palette: ${colorPalette.join(", ")}`;
  }

  // Add intensity
  const intensityDescriptions = [
    "subtle and muted",
    "soft and gentle",
    "balanced and natural",
    "vivid and vibrant",
    "intense and dramatic",
  ];
  const intensityIndex = Math.floor(intensity * 4);
  enhanced += `. ${intensityDescriptions[intensityIndex]}`;

  return enhanced;
}

/**
 * Get transition type based on emotional context
 */
function getTransitionType(
  emotion: string,
  index?: number,
  total?: number
): "fade" | "slide" | "dissolve" | "morph" {
  const transitions: Record<string, "fade" | "slide" | "dissolve" | "morph"> = {
    joy: "dissolve",
    sadness: "fade",
    anger: "slide",
    fear: "morph",
    excitement: "dissolve",
    calm: "fade",
    neutral: "dissolve",
  };

  // Add variety to transitions
  if (index !== undefined && total !== undefined) {
    const transitionArray: Array<"fade" | "slide" | "dissolve" | "morph"> = [
      "fade",
      "slide",
      "dissolve",
      "morph",
    ];
    return transitionArray[index % transitionArray.length];
  }

  return transitions[emotion.toLowerCase()] || "dissolve";
}

/**
 * Get intensity from emotional context
 */
function getIntensityFromEmotion(emotion: string): number {
  const intensityMap: Record<string, number> = {
    joy: 0.8,
    sadness: 0.4,
    anger: 0.9,
    fear: 0.7,
    excitement: 0.95,
    calm: 0.3,
    neutral: 0.5,
  };

  return intensityMap[emotion.toLowerCase()] || 0.5;
}

/**
 * Calculate duration for a visual frame based on audio segment
 */
function calculateDuration(segment: AudioSegment): number {
  // Estimate: ~150 characters per minute of speech
  const estimatedMinutes = segment.text.length / 150;
  return Math.max(2000, Math.min(10000, estimatedMinutes * 60 * 1000));
}

/**
 * Generate transition animation CSS
 */
export function generateTransitionCSS(
  transitionType: "fade" | "slide" | "dissolve" | "morph",
  duration: number
): string {
  const durationSeconds = duration / 1000;

  const transitions: Record<string, string> = {
    fade: `
      @keyframes fadeTransition {
        0% { opacity: 0; }
        50% { opacity: 1; }
        100% { opacity: 0; }
      }
      animation: fadeTransition ${durationSeconds}s ease-in-out;
    `,
    slide: `
      @keyframes slideTransition {
        0% { transform: translateX(-100%); opacity: 0; }
        50% { transform: translateX(0); opacity: 1; }
        100% { transform: translateX(100%); opacity: 0; }
      }
      animation: slideTransition ${durationSeconds}s ease-in-out;
    `,
    dissolve: `
      @keyframes dissolveTransition {
        0% { opacity: 0; filter: blur(10px); }
        50% { opacity: 1; filter: blur(0); }
        100% { opacity: 0; filter: blur(10px); }
      }
      animation: dissolveTransition ${durationSeconds}s ease-in-out;
    `,
    morph: `
      @keyframes morphTransition {
        0% { opacity: 0; transform: scale(0.8) rotate(0deg); }
        50% { opacity: 1; transform: scale(1) rotate(5deg); }
        100% { opacity: 0; transform: scale(1.2) rotate(0deg); }
      }
      animation: morphTransition ${durationSeconds}s ease-in-out;
    `,
  };

  return transitions[transitionType] || transitions.dissolve;
}

/**
 * Synchronize visual frames with audio playback
 */
export function getVisualFrameAtTime(
  frames: VisualFrame[],
  currentTime: number
): VisualFrame | null {
  for (const frame of frames) {
    if (currentTime >= frame.timestamp && currentTime < frame.timestamp + frame.duration) {
      return frame;
    }
  }
  return null;
}

/**
 * Get next frame for smooth transitions
 */
export function getNextVisualFrame(
  frames: VisualFrame[],
  currentFrameId: string
): VisualFrame | null {
  const currentIndex = frames.findIndex((f) => f.id === currentFrameId);
  return currentIndex >= 0 && currentIndex < frames.length - 1 ? frames[currentIndex + 1] : null;
}
