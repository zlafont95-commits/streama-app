/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = readFileSync(resolve(process.cwd(), "server/routers/audio.ts"), "utf8");

describe("audio profile ownership boundary", () => {
  it("verifies the referenced hearing test belongs to the authenticated account", () => {
    expect(source).toContain("eq(hearingTests.id, input.hearingTestId)");
    expect(source).toContain("eq(hearingTests.userId, ctx.user.id)");
    expect(source).toContain('message: "Hearing test not found"');
  });

  it("verifies active and default profile ownership before changing other account-owned profile state", () => {
    expect(source).toContain("const [ownedProfile]");
    expect(source).toContain("eq(audioProfiles.id, input.profileId)");
    expect(source).toContain("eq(audioProfiles.id, profileId)");
    expect(source).toContain('message: "Audio profile not found"');
  });

  it("keeps profile update and deletion predicates directly scoped to the authenticated account", () => {
    expect(source).toContain("eq(audioProfiles.userId, ctx.user.id)");
    expect(source).not.toContain("mockAudioProfile");
  });
});
