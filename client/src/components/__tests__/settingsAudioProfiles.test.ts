/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const settings = readFileSync(resolve(import.meta.dirname, "../../pages/Settings.tsx"), "utf8");
const audioRouter = readFileSync(resolve(import.meta.dirname, "../../../../server/routers/audio.ts"), "utf8");

describe("settings audio profile controls", () => {
  it("uses account-scoped persisted profile procedures rather than simulated quality choices", () => {
    expect(settings).toContain("trpc.audio.getMyAudioProfiles.useQuery");
    expect(settings).toContain("trpc.audio.createAudioProfile.useMutation");
    expect(settings).toContain("trpc.audio.setActiveProfile.useMutation");
    expect(settings).toContain("does not claim to alter unavailable catalog playback");
  });

  it("keeps active profile and profile updates bound to the authenticated account", () => {
    expect(audioRouter).toContain("eq(audioProfiles.userId, ctx.user.id)");
    expect(audioRouter).toContain("eq(audioProfiles.id, input.profileId)");
    expect(audioRouter).toContain("eq(audioProfiles.id, profileId)");
  });
});
