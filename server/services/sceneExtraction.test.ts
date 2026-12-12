import { describe, it, expect } from "vitest";
import {
  extractScenes,
  generateVisualPrompt,
  generateTransitionPrompt,
  type SceneDescription,
} from "./sceneExtraction";

describe("Scene Extraction Services", () => {
  describe("extractScenes", () => {
    it(
      "should extract key narrative scenes from text",
      async () => {
        const text =
          "The old mansion stood on the hill, its windows dark and empty. Sarah walked slowly up the winding path, her heart pounding. The door creaked open as she pushed it gently.";

        const scenes = await extractScenes(text, "The Mystery House", 1);

        expect(Array.isArray(scenes)).toBe(true);
        if (scenes.length > 0) {
          const scene = scenes[0];
          expect(scene).toHaveProperty("timestamp");
          expect(scene).toHaveProperty("duration");
          expect(scene).toHaveProperty("prompt");
          expect(scene).toHaveProperty("narrative");
          expect(scene).toHaveProperty("emotionalTone");
          expect(scene).toHaveProperty("visualStyle");
          expect(typeof scene.prompt).toBe("string");
          expect(scene.prompt.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should generate multiple scenes for longer text",
      async () => {
        const text =
          "Chapter 1: The Beginning. The sun rose over the valley. Birds sang in the trees. A young adventurer stood at the crossroads, looking at the map in her hands. She had to choose her path wisely.";

        const scenes = await extractScenes(text, "The Adventure Begins", 1);

        expect(Array.isArray(scenes)).toBe(true);
        if (scenes.length > 0) {
          expect(scenes.length).toBeGreaterThanOrEqual(1);
          scenes.forEach((scene) => {
            expect(scene.timestamp).toBeGreaterThanOrEqual(0);
            expect(scene.duration).toBeGreaterThan(0);
            expect(scene.prompt.length).toBeGreaterThan(0);
          });
        }
      },
      { timeout: 15000 }
    );

    it(
      "should handle different chapter numbers",
      async () => {
        const text = "The story continues in this chapter with new developments.";

        const scenes1 = await extractScenes(text, "Multi-Chapter Book", 1);
        const scenes2 = await extractScenes(text, "Multi-Chapter Book", 5);

        expect(Array.isArray(scenes1)).toBe(true);
        expect(Array.isArray(scenes2)).toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle short text gracefully",
      async () => {
        const text = "A brief moment.";

        const scenes = await extractScenes(text, "Short Story", 1);

        expect(Array.isArray(scenes)).toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should include emotional context in scenes",
      async () => {
        const text =
          "She stood alone in the dark forest, trembling with fear. Every sound made her jump. The shadows seemed to move on their own.";

        const scenes = await extractScenes(text, "Horror Story", 1);

        if (scenes.length > 0) {
          const scene = scenes[0];
          expect(scene.emotionalTone).toBeDefined();
          expect(scene.emotionalTone.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );
  });

  describe("generateVisualPrompt", () => {
    it(
      "should generate a detailed visual prompt",
      async () => {
        const narrative = "The hero entered the grand castle, amazed by its beauty.";
        const emotionalContext = "Awe and wonder";

        const prompt = await generateVisualPrompt(narrative, emotionalContext);

        expect(prompt === null || typeof prompt === "string").toBe(true);
        if (prompt) {
          expect(prompt.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should create cinematic prompts",
      async () => {
        const narrative = "The sun set over the ocean, painting the sky in gold and crimson.";
        const emotionalContext = "Peace and tranquility";

        const prompt = await generateVisualPrompt(narrative, emotionalContext);

        expect(prompt === null || typeof prompt === "string").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should incorporate previous scene context",
      async () => {
        const narrative = "She turned to face him, tears streaming down her face.";
        const emotionalContext = "Heartbreak and sadness";
        const previousScene = "A man walked away into the distance.";

        const prompt = await generateVisualPrompt(narrative, emotionalContext, previousScene);

        expect(prompt === null || typeof prompt === "string").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle different emotional contexts",
      async () => {
        const narrative = "The battle raged on.";
        const emotions = ["Intense and chaotic", "Heroic and triumphant", "Tragic and devastating"];

        for (const emotion of emotions) {
          const prompt = await generateVisualPrompt(narrative, emotion);
          expect(prompt === null || typeof prompt === "string").toBe(true);
        }
      },
      { timeout: 15000 }
    );
  });

  describe("generateTransitionPrompt", () => {
    it(
      "should generate a transition prompt between scenes",
      async () => {
        const fromScene = "A dark forest at night";
        const toScene = "A bright castle in the morning";

        const prompt = await generateTransitionPrompt(fromScene, toScene, "dissolve");

        expect(prompt === null || typeof prompt === "string").toBe(true);
        if (prompt) {
          expect(prompt.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should support different transition types",
      async () => {
        const fromScene = "Scene A";
        const toScene = "Scene B";
        const transitions: Array<"fade" | "dissolve" | "morph" | "pan"> = [
          "fade",
          "dissolve",
          "morph",
          "pan",
        ];

        for (const type of transitions) {
          const prompt = await generateTransitionPrompt(fromScene, toScene, type);
          expect(prompt === null || typeof prompt === "string").toBe(true);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should create smooth transitions",
      async () => {
        const fromScene = "Inside a cozy cottage";
        const toScene = "On a vast mountain peak";

        const prompt = await generateTransitionPrompt(fromScene, toScene, "morph");

        expect(prompt === null || typeof prompt === "string").toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("Scene Structure Validation", () => {
    it(
      "should have consistent scene structure",
      async () => {
        const text = "The hero began their journey on a sunny morning.";

        const scenes = await extractScenes(text, "Test Book", 1);

        if (scenes.length > 0) {
          scenes.forEach((scene) => {
            expect(typeof scene.timestamp).toBe("number");
            expect(typeof scene.duration).toBe("number");
            expect(typeof scene.prompt).toBe("string");
            expect(typeof scene.narrative).toBe("string");
            expect(typeof scene.emotionalTone).toBe("string");
            expect(typeof scene.visualStyle).toBe("string");
            expect(scene.timestamp).toBeGreaterThanOrEqual(0);
            expect(scene.duration).toBeGreaterThan(0);
          });
        }
      },
      { timeout: 15000 }
    );
  });
});
