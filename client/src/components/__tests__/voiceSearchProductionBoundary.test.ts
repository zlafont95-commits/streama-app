/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("global voice search production boundary", () => {
  it("does not pretend a microphone recording completed a search without server transcription", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/YouTubeLayout.tsx"), "utf8");
    expect(source).toContain("Voice search is available from the microphone in the search box.");
    expect(source).not.toContain("Voice search complete");
    expect(source).not.toContain("mediaRecorder.start()");
    expect(source).not.toContain("Voice search enabled");
  });

  it("uses browser-native recognition only after a user presses the realtime search microphone control", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/RealtimeSearchBar.tsx"), "utf8");
    expect(source).toContain("getSpeechRecognitionConstructor");
    expect(source).toContain("recognition.start()");
    expect(source).toContain("onClick={handleVoiceSearch}");
    expect(source).toContain("Voice search is not supported by this browser.");
    expect(source).not.toContain("setTimeout");
    expect(source).not.toContain("Math.random");
  });

  it("routes the header microphone shortcut to the implemented search entry point instead of claiming voice search is unavailable", () => {
    const source = readFileSync(resolve(process.cwd(), "client/src/components/YouTubeLayout.tsx"), "utf8");
    expect(source).toContain("window.dispatchEvent(new Event(OPEN_STREAMA_SEARCH_EVENT))");
    expect(source).toContain("Voice search is available from the microphone in the search box.");
    expect(source).not.toContain("Voice search is unavailable until server-side transcription");
  });
});
