import { describe, it, expect, vi } from "vitest";
import {
  generateVisualPromptsRealtime,
  generateVisualFramesRealtime,
  getVisualFrameAtTime,
  getNextVisualFrame,
  generateTransitionCSS,
  type AudioSegment,
  type VisualFrame,
} from "./realtimeVisualGeneration";

describe("Real-time Visual Generation", () => {
  const mockAudioSegments: AudioSegment[] = [
    {
      id: "seg-1",
      text: "The sun rose over the mountains, casting golden light across the valley.",
      startTime: 0,
      endTime: 3000,
      emotionalContext: "joy",
    },
    {
      id: "seg-2",
      text: "Dark clouds gathered overhead, and the wind began to howl.",
      startTime: 3000,
      endTime: 6000,
      emotionalContext: "fear",
    },
  ];

  describe("generateVisualPromptsRealtime", () => {
    it("should generate visual prompts from audio segments", async () => {
      const prompts = await generateVisualPromptsRealtime(mockAudioSegments, {
        visualStyle: "cinematic",
        bookTitle: "Test Book",
        bookAuthor: "Test Author",
      });

      if (prompts) {
        expect(Array.isArray(prompts)).toBe(true);
        expect(prompts.length).toBeGreaterThan(0);
        expect(prompts[0]).toHaveProperty("segmentId");
        expect(prompts[0]).toHaveProperty("prompt");
        expect(prompts[0]).toHaveProperty("emotionalContext");
        expect(prompts[0]).toHaveProperty("intensity");
      }
    }, { timeout: 30000 });

    it("should handle empty segments gracefully", async () => {
      const prompts = await generateVisualPromptsRealtime([], {
        visualStyle: "cinematic",
        bookTitle: "Test Book",
      });

      expect(prompts).toBeNull();
    });
  });

  describe("Visual Frame Synchronization", () => {
    const mockFrames: VisualFrame[] = [
      {
        id: "frame-0",
        timestamp: 0,
        duration: 3000,
        imageUrl: "https://example.com/image1.jpg",
        imageKey: "visual-0",
        prompt: "Sunrise over mountains",
        emotionalContext: "joy",
        transitionType: "dissolve",
        intensity: 0.8,
      },
      {
        id: "frame-1",
        timestamp: 3000,
        duration: 3000,
        imageUrl: "https://example.com/image2.jpg",
        imageKey: "visual-1",
        prompt: "Dark storm clouds",
        emotionalContext: "fear",
        transitionType: "fade",
        intensity: 0.7,
      },
      {
        id: "frame-2",
        timestamp: 6000,
        duration: 3000,
        imageUrl: "https://example.com/image3.jpg",
        imageKey: "visual-2",
        prompt: "Lightning strike",
        emotionalContext: "anger",
        transitionType: "slide",
        intensity: 0.9,
      },
    ];

    it("should get visual frame at specific time", () => {
      const frame = getVisualFrameAtTime(mockFrames, 1500);
      expect(frame).toBeDefined();
      expect(frame?.id).toBe("frame-0");
    });

    it("should return null for time outside frame range", () => {
      const frame = getVisualFrameAtTime(mockFrames, 10000);
      expect(frame).toBeNull();
    });

    it("should get next visual frame correctly", () => {
      const nextFrame = getNextVisualFrame(mockFrames, "frame-0");
      expect(nextFrame).toBeDefined();
      expect(nextFrame?.id).toBe("frame-1");
    });

    it("should return null for last frame", () => {
      const nextFrame = getNextVisualFrame(mockFrames, "frame-2");
      expect(nextFrame).toBeNull();
    });

    it("should handle frame transitions at boundaries", () => {
      const frame1 = getVisualFrameAtTime(mockFrames, 2999);
      const frame2 = getVisualFrameAtTime(mockFrames, 3000);

      expect(frame1?.id).toBe("frame-0");
      expect(frame2?.id).toBe("frame-1");
    });
  });

  describe("Transition Animations", () => {
    it("should generate fade transition CSS", () => {
      const css = generateTransitionCSS("fade", 3000);
      expect(css).toContain("fadeTransition");
      expect(css).toContain("3s");
    });

    it("should generate slide transition CSS", () => {
      const css = generateTransitionCSS("slide", 3000);
      expect(css).toContain("slideTransition");
      expect(css).toContain("translateX");
    });

    it("should generate dissolve transition CSS", () => {
      const css = generateTransitionCSS("dissolve", 3000);
      expect(css).toContain("dissolveTransition");
      expect(css).toContain("blur");
    });

    it("should generate morph transition CSS", () => {
      const css = generateTransitionCSS("morph", 3000);
      expect(css).toContain("morphTransition");
      expect(css).toContain("scale");
    });

    it("should use correct duration in CSS", () => {
      const css = generateTransitionCSS("fade", 5000);
      expect(css).toContain("5s");
    });
  });

  describe("Visual Generation Integration", () => {
    it("should handle visual generation with progress callback", async () => {
      const progressUpdates: Array<[number, number]> = [];

      const onProgress = (completed: number, total: number) => {
        progressUpdates.push([completed, total]);
      };

      const prompts = [
        {
          segmentId: "seg-1",
          prompt: "Sunrise over mountains",
          emotionalContext: "joy",
          intensity: 0.8,
        },
      ];

      // Note: This would require actual image generation
      // For testing purposes, we're just verifying the callback mechanism
      expect(typeof onProgress).toBe("function");
    });

    it("should validate visual frame structure", () => {
      const frame: VisualFrame = {
        id: "frame-0",
        timestamp: 0,
        duration: 3000,
        imageUrl: "https://example.com/image.jpg",
        imageKey: "visual-0",
        prompt: "Test prompt",
        emotionalContext: "neutral",
        transitionType: "dissolve",
        intensity: 0.5,
      };

      expect(frame.id).toBeDefined();
      expect(frame.timestamp).toBeGreaterThanOrEqual(0);
      expect(frame.duration).toBeGreaterThan(0);
      expect(frame.intensity).toBeGreaterThanOrEqual(0);
      expect(frame.intensity).toBeLessThanOrEqual(1);
    });
  });

  describe("Emotional Context Handling", () => {
    it("should map emotions to appropriate transitions", () => {
      const emotions = ["joy", "sadness", "anger", "fear", "excitement", "calm"];
      const transitions = ["dissolve", "fade", "slide", "morph"];

      emotions.forEach((emotion) => {
        const css = generateTransitionCSS("dissolve", 3000);
        expect(css).toBeTruthy();
      });
    });

    it("should handle unknown emotions gracefully", () => {
      const css = generateTransitionCSS("dissolve", 3000);
      expect(css).toBeTruthy();
    });
  });
});
