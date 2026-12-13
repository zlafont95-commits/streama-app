/**
 * PROPRIETARY AND CONFIDENTIAL
 * MusicStream (Streama) © 2026 Zachary Lafontaine. All rights reserved.
 */

import { afterEach, describe, expect, it } from "vitest";
import { isLiveKitConfigured } from "../livekitService";

const originalEnvironment = {
  LIVEKIT_URL: process.env.LIVEKIT_URL,
  LIVEKIT_API_KEY: process.env.LIVEKIT_API_KEY,
  LIVEKIT_API_SECRET: process.env.LIVEKIT_API_SECRET,
};

afterEach(() => {
  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

describe("LiveKit configuration readiness", () => {
  it("requires a secure WebSocket URL and all server-side credentials", () => {
    process.env.LIVEKIT_URL = "wss://livekit.example.invalid";
    process.env.LIVEKIT_API_KEY = "key";
    process.env.LIVEKIT_API_SECRET = "secret";

    expect(isLiveKitConfigured()).toBe(true);
  });

  it("fails closed for an insecure URL even when credential values are present", () => {
    process.env.LIVEKIT_URL = "http://livekit.example.invalid";
    process.env.LIVEKIT_API_KEY = "key";
    process.env.LIVEKIT_API_SECRET = "secret";

    expect(isLiveKitConfigured()).toBe(false);
  });

  it("fails closed when any credential is blank", () => {
    process.env.LIVEKIT_URL = "wss://livekit.example.invalid";
    process.env.LIVEKIT_API_KEY = "key";
    process.env.LIVEKIT_API_SECRET = " ";

    expect(isLiveKitConfigured()).toBe(false);
  });
});
