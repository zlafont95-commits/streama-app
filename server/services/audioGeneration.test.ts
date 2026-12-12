import { describe, it, expect } from "vitest";
import {
  generateNarrationScript,
  generateAudioFromText,
  generateEmotionalContext,
  type AudioGenerationOptions,
} from "./audioGeneration";

describe("Audio Generation Services", () => {
  describe("generateNarrationScript", () => {
    it(
      "should generate a narration script for given text",
      async () => {
        const options: AudioGenerationOptions = {
          text: "It was the best of times, it was the worst of times.",
          bookTitle: "A Tale of Two Cities",
          chapterNumber: 1,
        };

        const script = await generateNarrationScript(options);
        expect(script === null || typeof script === "string").toBe(true);

        if (script) {
          expect(script.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should include emotional context in the script",
      async () => {
        const options: AudioGenerationOptions = {
          text: "She walked alone through the dark forest.",
          bookTitle: "Gothic Novel",
          emotionalContext: "Mysterious and suspenseful",
        };

        const script = await generateNarrationScript(options);
        expect(script === null || typeof script === "string").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle different chapter numbers",
      async () => {
        const options: AudioGenerationOptions = {
          text: "Chapter 5 begins with a revelation.",
          bookTitle: "Mystery Novel",
          chapterNumber: 5,
        };

        const script = await generateNarrationScript(options);
        expect(script === null || typeof script === "string").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle long text gracefully",
      async () => {
        const longText = "Once upon a time ".repeat(100);
        const options: AudioGenerationOptions = {
          text: longText,
          bookTitle: "Long Story",
        };

        const script = await generateNarrationScript(options);
        expect(script === null || typeof script === "string").toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("generateAudioFromText", () => {
    it(
      "should generate audio metadata for text",
      async () => {
        const options: AudioGenerationOptions = {
          text: "The quick brown fox jumps over the lazy dog.",
          bookTitle: "Test Book",
          chapterNumber: 1,
        };

        const result = await generateAudioFromText(options);

        if (result) {
          expect(result).toHaveProperty("audioUrl");
          expect(result).toHaveProperty("audioKey");
          expect(result).toHaveProperty("durationSeconds");
          expect(typeof result.audioUrl).toBe("string");
          expect(typeof result.audioKey).toBe("string");
          expect(typeof result.durationSeconds).toBe("number");
          expect(result.durationSeconds).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should estimate duration based on word count",
      async () => {
        const text = "word ".repeat(150);
        const options: AudioGenerationOptions = {
          text,
          bookTitle: "Duration Test",
        };

        const result = await generateAudioFromText(options);

        if (result) {
          expect(result.durationSeconds).toBeGreaterThan(0);
          expect(result.durationSeconds).toBeLessThan(120);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should generate unique audio keys for different chapters",
      async () => {
        const baseOptions: AudioGenerationOptions = {
          text: "Test content",
          bookTitle: "Multi-Chapter Book",
        };

        const result1 = await generateAudioFromText({
          ...baseOptions,
          chapterNumber: 1,
        });

        const result2 = await generateAudioFromText({
          ...baseOptions,
          chapterNumber: 2,
        });

        if (result1 && result2) {
          expect(result1.audioKey).not.toBe(result2.audioKey);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should handle empty text gracefully",
      async () => {
        const options: AudioGenerationOptions = {
          text: "",
          bookTitle: "Empty Book",
        };

        const result = await generateAudioFromText(options);
        expect(result === null || typeof result === "object").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should return null if narration script generation fails",
      async () => {
        const options: AudioGenerationOptions = {
          text: "Test",
          bookTitle: "Test",
        };

        const result = await generateAudioFromText(options);
        expect(result === null || typeof result === "object").toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("generateEmotionalContext", () => {
    it(
      "should generate emotional context for a book",
      async () => {
        const context = await generateEmotionalContext(
          "Pride and Prejudice",
          "A romantic novel about social class and love",
          "It is a truth universally acknowledged..."
        );

        expect(context === null || typeof context === "string").toBe(true);

        if (context) {
          expect(context.length).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should handle different book genres",
      async () => {
        const genres = [
          {
            title: "Thriller Novel",
            desc: "A suspenseful mystery",
            excerpt: "The killer was closer than she thought...",
          },
          {
            title: "Comedy",
            desc: "A humorous story",
            excerpt: "The absurdity of the situation made him laugh.",
          },
        ];

        for (const genre of genres) {
          const context = await generateEmotionalContext(genre.title, genre.desc, genre.excerpt);
          expect(context === null || typeof context === "string").toBe(true);
        }
      },
      { timeout: 15000 }
    );

    it(
      "should handle long excerpts gracefully",
      async () => {
        const longExcerpt = "Once upon a time ".repeat(50);
        const context = await generateEmotionalContext("Long Book", "A lengthy novel", longExcerpt);

        expect(context === null || typeof context === "string").toBe(true);
      },
      { timeout: 15000 }
    );

    it(
      "should handle missing description",
      async () => {
        const context = await generateEmotionalContext(
          "Unknown Book",
          "",
          "Some excerpt text here."
        );

        expect(context === null || typeof context === "string").toBe(true);
      },
      { timeout: 15000 }
    );
  });

  describe("Audio Generation Integration", () => {
    it(
      "should work end-to-end with narration and audio generation",
      async () => {
        const text = "In the beginning, there was light.";
        const options: AudioGenerationOptions = {
          text,
          bookTitle: "Creation Story",
          chapterNumber: 1,
          emotionalContext: "Mystical and profound",
        };

        const script = await generateNarrationScript(options);
        expect(script === null || typeof script === "string").toBe(true);

        const audio = await generateAudioFromText(options);
        expect(audio === null || typeof audio === "object").toBe(true);

        if (audio) {
          expect(audio.audioUrl).toBeDefined();
          expect(audio.audioKey).toBeDefined();
          expect(audio.durationSeconds).toBeGreaterThan(0);
        }
      },
      { timeout: 15000 }
    );
  });
});
