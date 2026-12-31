export const STORY_MOTION_VIDEO_URL =
  "/manus-storage/public/literature-storyteller-hero_deb94ddc.mp4";

export const IT_OPENING_MOTION_VIDEO_URL =
  "/manus-storage/public/it-action-clip-opening_77e94c4b.mp4";

export interface StoryMotionClip {
  id: string;
  url: string;
  startTime: number;
  duration: number;
  sourceOffset?: number;
}

/**
 * The story stage uses a shared static atmospheric clip with different source
 * offsets as a visual fallback. It is not generated for a particular book or
 * story. Per-book URLs can replace it without changing playback logic.
 */
export const STORY_MOTION_CLIPS: StoryMotionClip[] = [
  {
    id: "opening-atmosphere",
    url: STORY_MOTION_VIDEO_URL,
    startTime: 0,
    duration: 20,
    sourceOffset: 0,
  },
  {
    id: "rising-atmosphere",
    url: STORY_MOTION_VIDEO_URL,
    startTime: 20,
    duration: 20,
    sourceOffset: 1.6,
  },
  {
    id: "lingering-atmosphere",
    url: STORY_MOTION_VIDEO_URL,
    startTime: 40,
    duration: 20,
    sourceOffset: 3.2,
  },
];
