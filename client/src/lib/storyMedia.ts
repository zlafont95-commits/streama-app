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
 * The production fallback timeline uses the generated atmospheric clip with
 * different source offsets until a book has its own uploaded clip sequence.
 * The players treat this as a normal clip timeline, so per-book URLs can be
 * swapped in without changing playback or synchronization logic.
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
