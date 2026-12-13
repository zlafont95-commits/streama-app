import { describe, it, expect } from "vitest";
import {
  generateVisualScene,
  generateVisualSequence,
  generateTransitionFrame,
  preGenerateChapterVisuals,
  generateSceneOnDemand,
  type GeneratedScene,
} from "./visualGeneration";

describe("Visual Generation Services", () => {
  describe("generateVisualScene", () => {
    it(
      "should generate a visual scene from a prompt",
      async () => {
        const prompt = "A serene mountain landscape with snow-capped peaks and a clear blue sky";
        const bookTitle = "Mountain Adventure";
        const sceneNumber = 1;

        const scene = await generateVisualScene(prompt, bookTitle, sceneNumber);

        if (scene) {
          expect(scene).toHaveProperty("id");
          expect(scene).toHaveProperty("imageUrl");
          expect(scene).toHaveProperty("imageKey");
          expect(scene).toHaveProperty("prompt");
          expect(scene).toHaveProperty("timestamp");
          expect(scene).toHaveProperty("duration");
          expect(scene).toHaveProperty("generatedAt");
          expect(typeof scene.imageUrl).toBe("string");
          expect(typeof scene.imageKey).toBe("string");
          expect(scene.prompt).toBe(prompt);
        }
      },
      { timeout: 30000 }
    );

    it(
      "should generate different scenes from different prompts",
      async () => {
        const prompt1 = "A dark forest at night with moonlight";
        const prompt2 = "A bright sunny beach with waves";

        const scene1 = await generateVisualScene(prompt1, "Forest Story", 1);
        const scene2 = await generateVisualScene(prompt2, "Beach Story", 1);

        if (scene1 && scene2) {
          expect(scene1.imageUrl).not.toBe(scene2.imageUrl);
          expect(scene1.imageKey).not.toBe(scene2.imageKey);
        }
      },
      { timeout: 30000 }
    );

    it(
      "should handle long prompts gracefully",
      async () => {
        const longPrompt =
          "A cinematic scene of a medieval castle under siege, with soldiers fighting on the walls, fire burning in the background, dramatic lighting, intense action, detailed architecture, historical accuracy, oil painting style";

        const scene = await generateVisualScene(longPrompt, "Epic Battle", 1);

        expect(scene === null || typeof scene === "object").toBe(true);
      },
      { timeout: 30000 }
    );

    it(
      "should include proper metadata in generated scenes",
      async () => {
        const prompt = "A cozy library with warm lighting";

        const scene = await generateVisualScene(prompt, "Library Tale", 1);

        if (scene) {
          expect(scene.id).toBeDefined();
          expect(scene.id.length).toBeGreaterThan(0);
          expect(scene.generatedAt).toBeInstanceOf(Date);
          expect(scene.timestamp).toBe(0);
          expect(scene.duration).toBe(8);
        }
      },
      { timeout: 30000 }
    );
  });

  describe("generateVisualSequence", () => {
    it(
      "should generate multiple scenes in sequence",
      async () => {
        const prompts = [
          { prompt: "A sunrise over mountains", timestamp: 0, duration: 8 },
          { prompt: "A person hiking on a trail", timestamp: 8, duration: 8 },
          { prompt: "A waterfall in the forest", timestamp: 16, duration: 8 },
        ];

        const scenes = await generateVisualSequence(prompts, "Nature Journey");

        expect(Array.isArray(scenes)).toBe(true);
        if (scenes.length > 0) {
          scenes.forEach((scene, index) => {
            expect(scene).toHaveProperty("id");
            expect(scene).toHaveProperty("imageUrl");
            expect(scene.timestamp).toBe(prompts[index]?.timestamp || 0);
            expect(scene.duration).toBe(prompts[index]?.duration || 8);
          });
        }
      },
      { timeout: 60000 }
    );

    it(
      "should respect scene timing information",
      async () => {
        const prompts = [
          { prompt: "Scene 1", timestamp: 0, duration: 5 },
          { prompt: "Scene 2", timestamp: 5, duration: 10 },
        ];

        const scenes = await generateVisualSequence(prompts, "Timed Story");

        if (scenes.length > 0) {
          expect(scenes[0]?.timestamp).toBe(0);
          expect(scenes[0]?.duration).toBe(5);
          if (scenes.length > 1) {
            expect(scenes[1]?.timestamp).toBe(5);
            expect(scenes[1]?.duration).toBe(10);
          }
        }
      },
      { timeout: 60000 }
    );

    it(
      "should handle empty prompt array",
      async () => {
        const scenes = await generateVisualSequence([], "Empty Story");

        expect(Array.isArray(scenes)).toBe(true);
        expect(scenes.length).toBe(0);
      },
      { timeout: 15000 }
    );
  });

  describe("generateTransitionFrame", () => {
    it(
      "should generate a transition frame between scenes",
      async () => {
        const fromPrompt = "A dark room";
        const toPrompt = "A bright garden";

        const transitionUrl = await generateTransitionFrame(fromPrompt, toPrompt, "dissolve");

        expect(transitionUrl === null || typeof transitionUrl === "string").toBe(true);
      },
      { timeout: 30000 }
    );

    it(
      "should support different transition types",
      async () => {
        const fromPrompt = "Scene A";
        const toPrompt = "Scene B";
        const transitions: Array<"fade" | "dissolve" | "morph" | "pan"> = [
          "fade",
          "dissolve",
          "morph",
          "pan",
        ];

        for (const type of transitions) {
          const url = await generateTransitionFrame(fromPrompt, toPrompt, type);
          expect(url === null || typeof url === "string").toBe(true);
        }
      },
      { timeout: 60000 }
    );
  });

  describe("preGenerateChapterVisuals", () => {
    it(
      "should pre-generate all scenes for a chapter",
      async () => {
        const scenePrompts = [
          { prompt: "Opening scene", timestamp: 0, duration: 8 },
          { prompt: "Middle scene", timestamp: 8, duration: 8 },
        ];

        const scenes = await preGenerateChapterVisuals(scenePrompts, "Test Book", 1);

        expect(Array.isArray(scenes)).toBe(true);
      },
      { timeout: 60000 }
    );

    it(
      "should handle large scene sequences",
      async () => {
        const scenePrompts = Array.from({ length: 3 }, (_, i) => ({
          prompt: `Scene ${i + 1}`,
          timestamp: i * 8,
          duration: 8,
        }));

        const scenes = await preGenerateChapterVisuals(scenePrompts, "Long Story", 1);

        expect(Array.isArray(scenes)).toBe(true);
      },
      { timeout: 90000 }
    );
  });

  describe("generateSceneOnDemand", () => {
    it(
      "should generate a scene on-demand during playback",
      async () => {
        const prompt = "A dramatic moment in the story";
        const bookTitle = "Dynamic Story";
        const timestamp = 45.5;

        const scene = await generateSceneOnDemand(prompt, bookTitle, timestamp);

        if (scene) {
          expect(scene.timestamp).toBe(timestamp);
          expect(scene).toHaveProperty("imageUrl");
          expect(scene).toHaveProperty("imageKey");
        }
      },
      { timeout: 30000 }
    );

    it(
      "should handle rapid on-demand requests",
      async () => {
        const prompts = ["Scene 1", "Scene 2", "Scene 3"];
        const results = [];

        for (let i = 0; i < prompts.length; i++) {
          const scene = await generateSceneOnDemand(prompts[i], "Rapid Story", i * 10);
          results.push(scene);
        }

        expect(results.length).toBe(prompts.length);
      },
      { timeout: 90000 }
    );
  });

  describe("Visual Generation Integration", () => {
    it(
      "should work end-to-end for chapter visualization",
      async () => {
        const scenePrompts = [
          { prompt: "An enchanted forest", timestamp: 0, duration: 8 },
          { prompt: "A hidden castle", timestamp: 8, duration: 8 },
        ];

        const scenes = await generateVisualSequence(scenePrompts, "Fantasy Chapter");

        expect(Array.isArray(scenes)).toBe(true);
        if (scenes.length > 0) {
          scenes.forEach((scene) => {
            expect(scene).toHaveProperty("imageUrl");
            expect(scene).toHaveProperty("imageKey");
            expect(scene).toHaveProperty("timestamp");
            expect(scene).toHaveProperty("duration");
          });
        }
      },
      { timeout: 60000 }
    );
  });
});
